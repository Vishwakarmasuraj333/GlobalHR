import crypto from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RoleSlug } from "@prisma/client";
import {
  verifyStripeWebhookSignature,
  isStripeConfigured,
  isStripeWebhookConfigured,
} from "@/lib/billing/stripe";
import {
  buildTenantObjectKey,
  createS3PresignedUrl,
  isKeyOwnedByTenant,
} from "@/lib/security/upload";
import { checkDistributedRateLimit, resetRateLimitStore } from "@/lib/security/rate-limit";
import { hasPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  resetRateLimitStore();
  vi.restoreAllMocks();
});

describe("Stripe Webhook Signature Verification", () => {
  const secret = "whsec_test_secret_value_12345";
  const payload = JSON.stringify({ id: "evt_test_1", type: "checkout.session.completed" });

  function buildSig(body: string, ts: number, sec: string): string {
    const hmac = crypto
      .createHmac("sha256", sec)
      .update(`${ts}.${body}`, "utf8")
      .digest("hex");
    return `t=${ts},v1=${hmac}`;
  }

  it("accepts a valid HMAC-SHA256 Stripe signature inside tolerance", () => {
    const ts = Math.floor(Date.now() / 1000);
    const sig = buildSig(payload, ts, secret);
    const result = verifyStripeWebhookSignature(payload, sig, secret);
    expect(result.valid).toBe(true);
  });

  it("rejects a tampered payload body", () => {
    const ts = Math.floor(Date.now() / 1000);
    const sig = buildSig(payload, ts, secret);
    const result = verifyStripeWebhookSignature(payload + " ", sig, secret);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/mismatch/i);
  });

  it("rejects an expired webhook timestamp outside tolerance", () => {
    const oldTs = Math.floor(Date.now() / 1000) - 600;
    const sig = buildSig(payload, oldTs, secret);
    const result = verifyStripeWebhookSignature(payload, sig, secret, 300);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/tolerance/i);
  });

  it("rejects malformed or missing signature headers", () => {
    expect(verifyStripeWebhookSignature(payload, null, secret).valid).toBe(false);
    expect(verifyStripeWebhookSignature(payload, "invalid", secret).valid).toBe(false);
  });

  it("reports unconfigured honestly when Stripe keys are missing", () => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    expect(isStripeConfigured()).toBe(false);
    expect(isStripeWebhookConfigured()).toBe(false);
  });
});

describe("S3 / Cloudflare R2 SigV4 Presigning & Tenant Key Isolation", () => {
  const orgA = "11111111-1111-4111-8111-111111111111";
  const orgB = "22222222-2222-4222-8222-222222222222";

  it("builds tenant-scoped keys and blocks cross-tenant or traversal keys", () => {
    const key = buildTenantObjectKey(orgA, "EMPLOYEE_DOCUMENT", "../../secret passport.pdf");
    expect(key.startsWith(`${orgA}/employee_document/`)).toBe(true);
    expect(key.includes("..")).toBe(false);
    expect(isKeyOwnedByTenant(key, orgA)).toBe(true);
    expect(isKeyOwnedByTenant(key, orgB)).toBe(false);
    expect(isKeyOwnedByTenant(`../${orgA}/doc.pdf`, orgA)).toBe(false);
    expect(isKeyOwnedByTenant(`/${orgA}/doc.pdf`, orgA)).toBe(false);
    expect(isKeyOwnedByTenant(`${orgA}/foo\\bar.pdf`, orgA)).toBe(false);
    expect(isKeyOwnedByTenant(`${orgA}/foo\0bar.pdf`, orgA)).toBe(false);
  });

  it("generates AWS SigV4 presigned PUT URL for standard AWS S3", () => {
    process.env.S3_BUCKET = "globalhr-test-bucket";
    process.env.S3_REGION = "eu-west-2";
    process.env.S3_ACCESS_KEY_ID = "AKIAEXAMPLEKEY";
    process.env.S3_SECRET_ACCESS_KEY = "supersecretkey123";
    delete process.env.S3_ENDPOINT;

    const key = buildTenantObjectKey(orgA, "RESUME", "candidate-cv.pdf");
    const res = createS3PresignedUrl({
      method: "PUT",
      objectKey: key,
      contentType: "application/pdf",
      expiresInSeconds: 300,
    });

    expect(res.provider).toBe("AWS S3");
    expect(res.url).toContain("https://globalhr-test-bucket.s3.eu-west-2.amazonaws.com/");
    expect(res.url).toContain("X-Amz-Algorithm=AWS4-HMAC-SHA256");
    expect(res.url).toContain("X-Amz-Signature=");
    expect(res.expiresInSeconds).toBe(300);
  });

  it("generates path-style SigV4 presigned GET URL for Cloudflare R2 endpoint", () => {
    process.env.S3_BUCKET = "globalhr-r2-docs";
    process.env.S3_REGION = "auto";
    process.env.S3_ACCESS_KEY_ID = "R2ACCESSKEY";
    process.env.S3_SECRET_ACCESS_KEY = "R2SECRETKEY";
    process.env.S3_ENDPOINT = "https://acct123.r2.cloudflarestorage.com";

    const key = `${orgA}/employee_document/contract.pdf`;
    const res = createS3PresignedUrl({
      method: "GET",
      objectKey: key,
      expiresInSeconds: 180,
    });

    expect(res.provider).toBe("S3-compatible (R2/Custom)");
    expect(res.url).toContain("https://acct123.r2.cloudflarestorage.com/globalhr-r2-docs/");
    expect(res.url).toContain("X-Amz-Signature=");
  });

  it("throws honestly when object storage env vars are missing", () => {
    delete process.env.S3_BUCKET;
    expect(() =>
      createS3PresignedUrl({ method: "GET", objectKey: `${orgA}/a.pdf` })
    ).toThrow("OBJECT_STORAGE_NOT_CONFIGURED");
  });
});

describe("Distributed Redis Rate Limiter", () => {
  it("falls back cleanly to in-memory limiter when Upstash Redis env vars are unset", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    const r1 = await checkDistributedRateLimit("test-fallback-key", 2, 60_000);
    const r2 = await checkDistributedRateLimit("test-fallback-key", 2, 60_000);
    const r3 = await checkDistributedRateLimit("test-fallback-key", 2, 60_000);
    expect(r1.backend).toBe("memory");
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
  });

  it("uses Upstash REST pipeline when configured and enforces distributed count", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 3 }, { result: 1 }, { result: 45 }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const res = await checkDistributedRateLimit("login:1.2.3.4", 2, 60_000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(res.backend).toBe("redis");
    expect(res.allowed).toBe(false);
    expect(res.remaining).toBe(0);
    expect(res.retryAfterSeconds).toBe(45);
  });
});

describe("Live RBAC Role-Permission Persistence (Real PostgreSQL)", () => {
  it("grants and revokes a non-admin permission dynamically and updates hasPermission immediately", async () => {
    const supportRole = await prisma.role.findUnique({ where: { slug: RoleSlug.SUPPORT } });
    const perm = await prisma.permission.findUnique({ where: { key: "organizations.read" } });
    expect(supportRole).not.toBeNull();
    expect(perm).not.toBeNull();

    const hadInitially = await hasPermission(RoleSlug.SUPPORT, "organizations.read");
    expect(hadInitially).toBe(false);

    try {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: supportRole!.id, permissionId: perm!.id },
        },
        update: {},
        create: { roleId: supportRole!.id, permissionId: perm!.id },
      });

      expect(await hasPermission(RoleSlug.SUPPORT, "organizations.read")).toBe(true);
    } finally {
      await prisma.rolePermission.deleteMany({
        where: { roleId: supportRole!.id, permissionId: perm!.id },
      });
    }

    expect(await hasPermission(RoleSlug.SUPPORT, "organizations.read")).toBe(false);
  });

  it("SUPER_ADMIN always retains full permission checks", async () => {
    expect(await hasPermission(RoleSlug.SUPER_ADMIN, "roles.write")).toBe(true);
    expect(await hasPermission(RoleSlug.SUPER_ADMIN, "organizations.write")).toBe(true);
  });
});
