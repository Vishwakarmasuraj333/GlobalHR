import { describe, it, expect, beforeEach } from "vitest";
import {
  sanitizeText,
  normalizeEmail,
  escapeHtml,
  isHoneypotTriggered,
} from "@/lib/security/sanitize";
import {
  checkRateLimit,
  getClientIp,
  resetRateLimitStore,
  getRateLimitBucketCount,
} from "@/lib/security/rate-limit";
import {
  isValidUuid,
  parsePagination,
  sanitizeCsvCell,
  handlePrismaError,
  invalidIdResponse,
} from "@/lib/security/http";
import {
  generateOpaqueToken,
  hashToken,
  generatePartnerCode,
} from "@/lib/security/tokens";
import { signSessionToken, verifySessionToken, getSessionTtlSeconds } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/security/password";

describe("Sanitization & XSS Prevention", () => {
  it("strips ASCII control characters from user input", () => {
    expect(sanitizeText("Hello\u0000\u0007\u001F World\u007F")).toBe("Hello World");
  });

  it("preserves newlines and tabs in sanitizeText", () => {
    expect(sanitizeText("Line 1\nLine 2\tOK")).toBe("Line 1\nLine 2\tOK");
  });

  it("trims leading and trailing whitespace", () => {
    expect(sanitizeText("   Global HR   ")).toBe("Global HR");
  });

  it("preserves unicode characters safely", () => {
    expect(sanitizeText("Priya — नमस्ते 👋")).toBe("Priya — नमस्ते 👋");
  });

  it("normalizes email to lowercase and trims", () => {
    expect(normalizeEmail("  ADMIN\u0000@GlobalHR.CO.UK  ")).toBe("admin@globalhr.co.uk");
  });

  it("escapes script tags in HTML", () => {
    expect(escapeHtml("<script>alert(1)</script>")).toBe(
      "&lt;script&gt;alert(1)&lt;/script&gt;"
    );
  });

  it("escapes image onerror XSS vector", () => {
    expect(escapeHtml(`<img src=x onerror="steal('cookie')">`)).toBe(
      "&lt;img src=x onerror=&quot;steal(&#39;cookie&#39;)&quot;&gt;"
    );
  });

  it("escapes ampersands without double-escaping later entities", () => {
    expect(escapeHtml("R&D <HR>")).toBe("R&amp;D &lt;HR&gt;");
  });

  it("detects non-empty honeypot strings", () => {
    expect(isHoneypotTriggered("https://spam.example")).toBe(true);
    expect(isHoneypotTriggered("x")).toBe(true);
  });

  it("ignores empty, whitespace, null, undefined, and non-string honeypot values", () => {
    expect(isHoneypotTriggered("")).toBe(false);
    expect(isHoneypotTriggered("   ")).toBe(false);
    expect(isHoneypotTriggered(null)).toBe(false);
    expect(isHoneypotTriggered(undefined)).toBe(false);
    expect(isHoneypotTriggered(123)).toBe(false);
  });
});

describe("Rate Limiter", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("allows requests up to the configured limit", () => {
    expect(checkRateLimit("k1", 3, 60_000)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterSeconds: 0,
      backend: "memory",
    });
    expect(checkRateLimit("k1", 3, 60_000).remaining).toBe(1);
    expect(checkRateLimit("k1", 3, 60_000).remaining).toBe(0);
  });

  it("blocks requests exceeding the limit with positive retryAfterSeconds", () => {
    checkRateLimit("k2", 1, 30_000);
    const blocked = checkRateLimit("k2", 1, 30_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(30);
  });

  it("isolates buckets across distinct keys", () => {
    checkRateLimit("ip-a", 1, 60_000);
    expect(checkRateLimit("ip-a", 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit("ip-b", 1, 60_000).allowed).toBe(true);
    expect(getRateLimitBucketCount()).toBe(2);
  });

  it("clamps zero/negative limits safely to 1", () => {
    expect(checkRateLimit("clamp", 0, 60_000).allowed).toBe(true);
    expect(checkRateLimit("clamp", 0, 60_000).allowed).toBe(false);
  });

  it("resets store cleanly", () => {
    checkRateLimit("temp", 1, 60_000);
    resetRateLimitStore();
    expect(getRateLimitBucketCount()).toBe(0);
    expect(checkRateLimit("temp", 1, 60_000).allowed).toBe(true);
  });

  it("extracts first IP from x-forwarded-for proxy chain", () => {
    const h = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1, 10.0.0.2" });
    expect(getClientIp(h)).toBe("203.0.113.5");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const h = new Headers({ "x-real-ip": "198.51.100.7" });
    expect(getClientIp(h)).toBe("198.51.100.7");
  });

  it("falls back to 127.0.0.1 when no IP headers are set", () => {
    expect(getClientIp(new Headers())).toBe("127.0.0.1");
  });

  it("truncates excessively long IP header strings to 64 chars", () => {
    const h = new Headers({ "x-real-ip": "9".repeat(120) });
    expect(getClientIp(h).length).toBe(64);
  });
});

describe("HTTP & Database Security Helpers", () => {
  it("accepts valid lowercase and uppercase UUIDs", () => {
    expect(isValidUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isValidUuid("550E8400-E29B-41D4-A716-446655440000")).toBe(true);
  });

  it.each([
    "",
    "not-a-uuid",
    "12345",
    "550e8400-e29b-41d4-a716-44665544000g",
    "' OR 1=1 --",
    "<script>alert(1)</script>",
    "../etc/passwd",
  ])("rejects invalid UUID input '%s'", (bad) => {
    expect(isValidUuid(bad)).toBe(false);
  });

  it("returns 400 JSON from invalidIdResponse", async () => {
    const res = invalidIdResponse("trial");
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain("trial");
  });

  it("parses pagination defaults accurately", () => {
    expect(parsePagination(new URLSearchParams())).toEqual({
      page: 1,
      limit: 25,
      skip: 0,
    });
  });

  it("computes skip from valid page and limit", () => {
    expect(parsePagination(new URLSearchParams("page=3&limit=20"))).toEqual({
      page: 3,
      limit: 20,
      skip: 40,
    });
  });

  it("clamps limit to maxLimit and invalid page to 1", () => {
    expect(parsePagination(new URLSearchParams("page=-5&limit=999"), 25, 100)).toEqual({
      page: 1,
      limit: 100,
      skip: 0,
    });
  });

  it("handles NaN pagination values gracefully", () => {
    expect(parsePagination(new URLSearchParams("page=abc&limit=xyz"))).toEqual({
      page: 1,
      limit: 25,
      skip: 0,
    });
  });

  it("prevents CSV formula injection across dangerous leading characters", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe(`"'=CMD|' /C calc'!A0"`);
    expect(sanitizeCsvCell("+1234")).toBe(`"'+1234"`);
    expect(sanitizeCsvCell("-100")).toBe(`"'-100"`);
    expect(sanitizeCsvCell("@SUM(A1:A5)")).toBe(`"'@SUM(A1:A5)"`);
  });

  it("escapes double quotes and strips newlines inside CSV cells", () => {
    expect(sanitizeCsvCell('He said "hi"\nnow')).toBe(`"He said ""hi"" now"`);
    expect(sanitizeCsvCell(null)).toBe(`""`);
  });

  it("maps Prisma P2025 error to 404", async () => {
    const res = handlePrismaError({ code: "P2025" }, "User");
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBe("User not found.");
  });

  it("maps Prisma P2002 error to 409", () => {
    expect(handlePrismaError({ code: "P2002" }, "Trial").status).toBe(409);
  });

  it("maps Prisma P2023 error to 400", () => {
    expect(handlePrismaError({ code: "P2023" }, "Plan").status).toBe(400);
  });

  it("maps unknown errors to 500 without leaking internals", async () => {
    const res = handlePrismaError(new Error("secret db password leak"), "Record");
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).not.toContain("secret db password leak");
  });
});

describe("Tokens, Passwords & JWT Sessions", () => {
  it("generates hex opaque tokens of expected byte length", () => {
    const tok = generateOpaqueToken(16);
    expect(tok).toMatch(/^[a-f0-9]{32}$/);
  });

  it("produces 64-char SHA-256 token hashes", () => {
    expect(hashToken("abc")).toMatch(/^[a-f0-9]{64}$/);
  });

  it("handles short company names in generatePartnerCode", () => {
    const code = generatePartnerCode("A!");
    expect(code).toMatch(/^GHR-AXX[A-F0-9]{6}$/);
  });

  it("returns false for empty password or hash in verifyPassword", async () => {
    expect(await verifyPassword("", "$2a$12$hash")).toBe(false);
    expect(await verifyPassword("pass", "")).toBe(false);
  });

  it("returns null for malformed or empty JWT tokens", async () => {
    expect(await verifySessionToken("")).toBeNull();
    expect(await verifySessionToken("a.b.c")).toBeNull();
  });

  it("preserves organizationId null and UUID claims in JWT round-trip", async () => {
    const orgId = "123e4567-e89b-12d3-a456-426614174000";
    const tok = await signSessionToken({
      sub: "user-1",
      email: "hr@company.com",
      name: "HR Lead",
      role: "HR_MANAGER",
      organizationId: orgId,
    });
    const decoded = await verifySessionToken(tok);
    expect(decoded?.organizationId).toBe(orgId);
    expect(decoded?.role).toBe("HR_MANAGER");
    expect(decoded?.exp).toBeGreaterThan(decoded?.iat ?? 0);
  });

  it("returns sane positive session TTL in seconds", () => {
    const ttl = getSessionTtlSeconds();
    expect(ttl).toBeGreaterThanOrEqual(3600);
    expect(ttl).toBeLessThanOrEqual(720 * 3600);
  });
});
