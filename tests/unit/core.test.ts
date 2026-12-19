import { describe, it, expect } from "vitest";
import {
  trialRegistrationSchema,
  contactSchema,
  registerSchema,
  loginSchema,
} from "@/lib/validations/schemas";
import { hashPassword, verifyPassword } from "@/lib/security/password";
import { generateOpaqueToken, hashToken, generatePartnerCode } from "@/lib/security/tokens";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { escapeHtml, isHoneypotTriggered, normalizeEmail } from "@/lib/security/sanitize";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { isAdminRole, isPartnerRole } from "@/lib/auth/rbac";

describe("Validation Schemas", () => {
  it("accepts a valid free trial payload", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "Alice Morgan",
      email: "alice@example.com",
      companyName: "Morgan Tech",
      sourceForm: "hero",
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid email and short company name on trial form", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "A",
      email: "not-an-email",
      companyName: "X",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.email).toBeDefined();
      expect(res.error.flatten().fieldErrors.companyName).toBeDefined();
    }
  });

  it("enforces strong password rules on registration", () => {
    const weak = registerSchema.safeParse({
      name: "Bob Smith",
      email: "bob@company.com",
      companyName: "Smith Co",
      password: "weak",
    });
    expect(weak.success).toBe(false);

    const strong = registerSchema.safeParse({
      name: "Bob Smith",
      email: "bob@company.com",
      companyName: "Smith Co",
      password: "StrongPassword123",
    });
    expect(strong.success).toBe(true);
  });

  it("validates contact messages properly", () => {
    expect(
      contactSchema.safeParse({
        fullName: "Jane Doe",
        email: "jane@company.com",
        subject: "Demo request",
        message: "We would like a product walkthrough next week.",
      }).success
    ).toBe(true);

    expect(
      contactSchema.safeParse({
        fullName: "J",
        email: "bad",
        subject: "Hi",
        message: "short",
      }).success
    ).toBe(false);
  });

  it("validates login schema", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "bad", password: "" }).success).toBe(false);
  });
});

describe("Security & Auth Utilities", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("MySecurePass!9");
    expect(hash).not.toBe("MySecurePass!9");
    expect(await verifyPassword("MySecurePass!9", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("generates opaque tokens and deterministic SHA-256 hashes", () => {
    const t1 = generateOpaqueToken(32);
    const t2 = generateOpaqueToken(32);
    expect(t1).not.toBe(t2);
    expect(hashToken(t1)).toBe(hashToken(t1));
    expect(hashToken(t1)).not.toBe(t1);
  });

  it("generates formatted partner codes", () => {
    const code = generatePartnerCode("Horizon HR Advisory");
    expect(code).toMatch(/^GHR-[A-Z0-9]{6}[A-F0-9]{6}$/);
  });

  it("sanitizes emails, escapes HTML, and detects honeypot", () => {
    expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(isHoneypotTriggered("spam-bot-value")).toBe(true);
    expect(isHoneypotTriggered("")).toBe(false);
  });

  it("enforces rate limiting windows", () => {
    const key = `unit-test-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      sub: "11111111-1111-1111-1111-111111111111",
      email: "admin@globalhr.local",
      name: "Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });
    const payload = await verifySessionToken(token);
    expect(payload?.email).toBe("admin@globalhr.local");
    expect(payload?.role).toBe("SUPER_ADMIN");
    expect(await verifySessionToken("tampered.token.value")).toBeNull();
  });

  it("correctly evaluates role helpers", () => {
    expect(isAdminRole("SUPER_ADMIN")).toBe(true);
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("HR_MANAGER")).toBe(false);
    expect(isAdminRole("PARTNER")).toBe(false);
    expect(isPartnerRole("PARTNER")).toBe(true);
    expect(isPartnerRole("EMPLOYEE")).toBe(false);
  });
});
