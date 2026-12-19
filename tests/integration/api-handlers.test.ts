import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { NextRequest } from "next/server";

const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value ? { name, value } : undefined;
    },
    set: (opts: { name: string; value: string }) => {
      cookieJar.set(opts.name, opts.value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

import { GET as healthGET } from "@/app/api/health/route";
import { GET as plansGET } from "@/app/api/plans/route";
import { POST as contactPOST } from "@/app/api/contact/route";
import { POST as trialsPOST } from "@/app/api/trials/route";
import { POST as loginPOST } from "@/app/api/auth/login/route";
import { POST as logoutPOST } from "@/app/api/auth/logout/route";
import { GET as meGET } from "@/app/api/auth/me/route";
import { POST as forgotPOST } from "@/app/api/auth/forgot-password/route";
import { POST as resetPOST } from "@/app/api/auth/reset-password/route";
import { POST as verifyEmailPOST } from "@/app/api/auth/verify-email/route";
import { GET as adminOverviewGET } from "@/app/api/admin/overview/route";
import { GET as adminAuditLogsGET } from "@/app/api/admin/audit-logs/route";
import { PATCH as adminApplicationsPATCH } from "@/app/api/admin/applications/[type]/[id]/route";
import { PATCH as adminUsersPATCH } from "@/app/api/admin/users/[id]/route";
import { PATCH as adminTrialsPATCH } from "@/app/api/admin/trials/[id]/route";
import { PATCH as adminContactsPATCH } from "@/app/api/admin/contacts/[id]/route";
import { PATCH as adminPlansPATCH } from "@/app/api/admin/plans/[id]/route";
import { prisma } from "@/lib/db/prisma";
import { resetRateLimitStore } from "@/lib/security/rate-limit";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";

const runId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
const contactEmailToClean: string[] = [];
const trialEmailToClean: string[] = [];
const orgIdsToClean: string[] = [];

function makeJsonReq(url: string, method: string, body?: unknown, ip = "10.99.0.1") {
  return new NextRequest(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
      "user-agent": "Vitest-API-Suite/1.0",
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

beforeEach(() => {
  resetRateLimitStore();
  cookieJar.clear();
});

afterAll(async () => {
  if (contactEmailToClean.length > 0) {
    await prisma.contactMessage.deleteMany({
      where: { email: { in: contactEmailToClean } },
    });
  }
  if (trialEmailToClean.length > 0) {
    await prisma.trial.deleteMany({ where: { contactEmail: { in: trialEmailToClean } } });
    await prisma.registration.deleteMany({ where: { email: { in: trialEmailToClean } } });
    await prisma.user.deleteMany({ where: { email: { in: trialEmailToClean } } });
  }
  if (orgIdsToClean.length > 0) {
    await prisma.subscription.deleteMany({ where: { organizationId: { in: orgIdsToClean } } });
    await prisma.organization.deleteMany({ where: { id: { in: orgIdsToClean } } });
  }
  await prisma.$disconnect();
});

describe("Health & Plans API Routes", () => {
  it("GET /api/health returns 200 with database connected", async () => {
    const res = await healthGET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(data.database).toBe("connected");
    expect(typeof data.latencyMs).toBe("number");
  });

  it("GET /api/plans returns active plans with free-trial", async () => {
    const res = await plansGET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.plans)).toBe(true);
    expect(data.plans.some((p: { slug: string }) => p.slug === "free-trial")).toBe(true);
  });
});

describe("POST /api/contact Handler", () => {
  it("returns 400 on invalid JSON body", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.1" },
      body: "{bad json",
    });
    expect((await contactPOST(req)).status).toBe(400);
  });

  it("returns 400 with fieldErrors on missing required fields", async () => {
    const res = await contactPOST(
      makeJsonReq("http://localhost:3000/api/contact", "POST", { fullName: "A" })
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.fieldErrors).toBeDefined();
  });

  it("silently accepts honeypot bot submission without persisting to DB", async () => {
    const botEmail = `bot-${runId}@spam.invalid`;
    const res = await contactPOST(
      makeJsonReq("http://localhost:3000/api/contact", "POST", {
        fullName: "Spam Bot",
        email: botEmail,
        subject: "Buy Stuff",
        message: "Spam message long enough to pass validation.",
        website: "https://spam.invalid",
      })
    );
    expect(res.status).toBe(201);
    const found = await prisma.contactMessage.findFirst({ where: { email: botEmail } });
    expect(found).toBeNull();
  });

  it("persists real contact submission including phone and companyWebsite", async () => {
    const email = `api-contact-${runId}@example.com`;
    contactEmailToClean.push(email);
    const res = await contactPOST(
      makeJsonReq("http://localhost:3000/api/contact", "POST", {
        fullName: "API Tester",
        email,
        phone: "+44 20 7946 1234",
        companyWebsite: "https://apitester.co.uk",
        subject: "API Integration Test",
        message: "Verifying real PostgreSQL contact persistence.",
        website: "",
      })
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);

    const saved = await prisma.contactMessage.findFirst({ where: { email } });
    expect(saved).not.toBeNull();
    expect(saved?.message).toContain("Contact Number: +44 20 7946 1234");
    expect(saved?.message).toContain("Website: https://apitester.co.uk");
  });

  it("enforces rate limiting with HTTP 429 and Retry-After header", async () => {
    const ip = "10.99.9.9";
    for (let i = 0; i < 8; i++) {
      await contactPOST(
        makeJsonReq("http://localhost:3000/api/contact", "POST", { fullName: "A" }, ip)
      );
    }
    const blocked = await contactPOST(
      makeJsonReq("http://localhost:3000/api/contact", "POST", { fullName: "A" }, ip)
    );
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
  });
});

describe("POST /api/trials Handler", () => {
  it("returns 400 for invalid trial payload", async () => {
    const res = await trialsPOST(
      makeJsonReq("http://localhost:3000/api/trials", "POST", { email: "nope" })
    );
    expect(res.status).toBe(400);
  });

  it("ignores honeypot trial submission without creating DB row", async () => {
    const botEmail = `bot-trial-${runId}@spam.invalid`;
    const res = await trialsPOST(
      makeJsonReq("http://localhost:3000/api/trials", "POST", {
        name: "Bot",
        email: botEmail,
        companyName: "BotCorp",
        website: "http://bot.invalid",
      })
    );
    expect(res.status).toBe(201);
    const saved = await prisma.trial.findUnique({ where: { contactEmail: botEmail } });
    expect(saved).toBeNull();
  });

  it("creates a real 14-day trial and rejects duplicate with 409", async () => {
    const email = `api-trial-${runId}@example.com`;
    trialEmailToClean.push(email);
    const first = await trialsPOST(
      makeJsonReq("http://localhost:3000/api/trials", "POST", {
        name: "Trial API User",
        email,
        companyName: `ApiTrialCo ${runId}`,
        sourceForm: "hero",
      })
    );
    expect(first.status).toBe(201);
    const firstBody = await first.json();
    orgIdsToClean.push(firstBody.data.organizationId);

    const dup = await trialsPOST(
      makeJsonReq("http://localhost:3000/api/trials", "POST", {
        name: "Trial API User",
        email,
        companyName: `ApiTrialCo ${runId}`,
        sourceForm: "footer",
      })
    );
    expect(dup.status).toBe(409);
  });
});

describe("Auth API Route Handlers", () => {
  it("POST /api/auth/login rejects malformed body with 400", async () => {
    const res = await loginPOST(
      makeJsonReq("http://localhost:3000/api/auth/login", "POST", { email: "bad" })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/login rejects unknown email with 401", async () => {
    const res = await loginPOST(
      makeJsonReq("http://localhost:3000/api/auth/login", "POST", {
        email: `ghost-${runId}@example.com`,
        password: "WrongPassword1",
      })
    );
    expect(res.status).toBe(401);
  });

  it("POST /api/auth/forgot-password rejects invalid email with 400", async () => {
    const res = await forgotPOST(
      makeJsonReq("http://localhost:3000/api/auth/forgot-password", "POST", {
        email: "invalid",
      })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/forgot-password returns generic 200 to prevent enumeration", async () => {
    const res = await forgotPOST(
      makeJsonReq("http://localhost:3000/api/auth/forgot-password", "POST", {
        email: `nonexistent-${runId}@example.com`,
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.message).toContain("If an account exists");
  });

  it("POST /api/auth/reset-password rejects weak password with 400", async () => {
    const res = await resetPOST(
      makeJsonReq("http://localhost:3000/api/auth/reset-password", "POST", {
        token: "a".repeat(32),
        password: "weak",
      })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/reset-password rejects non-existent token with 400", async () => {
    const res = await resetPOST(
      makeJsonReq("http://localhost:3000/api/auth/reset-password", "POST", {
        token: "z".repeat(64),
        password: "StrongPassword1",
      })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/verify-email rejects invalid token format with 400", async () => {
    const res = await verifyEmailPOST(
      makeJsonReq("http://localhost:3000/api/auth/verify-email", "POST", { token: "x" })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/verify-email rejects unknown token with 400", async () => {
    const res = await verifyEmailPOST(
      makeJsonReq("http://localhost:3000/api/auth/verify-email", "POST", {
        token: "y".repeat(64),
      })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/auth/logout returns 200 and clears ghr_session cookie", async () => {
    const res = await logoutPOST(
      makeJsonReq("http://localhost:3000/api/auth/logout", "POST")
    );
    expect(res.status).toBe(200);
    const cookie = res.cookies.get("ghr_session");
    expect(cookie?.maxAge).toBe(0);
  });

  it("GET /api/auth/me rejects unauthenticated request with 401", async () => {
    const res = await meGET();
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/overview rejects unauthenticated request with 401", async () => {
    const res = await adminOverviewGET();
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/audit-logs rejects unauthenticated request with 401", async () => {
    const res = await adminAuditLogsGET(
      new NextRequest("http://localhost:3000/api/admin/audit-logs?page=1&limit=10")
    );
    expect(res.status).toBe(401);
  });

  it("PATCH /api/admin/applications/unknown/:id returns 400", async () => {
    const res = await adminApplicationsPATCH(
      makeJsonReq("http://localhost:3000/api/admin/applications/unknown/123", "PATCH", {
        status: "APPROVED",
      }),
      { params: Promise.resolve({ type: "unknown", id: "123" }) }
    );
    expect(res.status).toBe(400);
  });

  it("denies non-admin EMPLOYEE from GET /api/admin/overview with 403", async () => {
    const tok = await signSessionToken({
      sub: "22222222-2222-2222-2222-222222222222",
      email: "emp@example.com",
      name: "Employee",
      role: "EMPLOYEE",
      organizationId: null,
    });
    cookieJar.set(SESSION_COOKIE_NAME, tok);
    expect((await adminOverviewGET()).status).toBe(403);
  });

  it("allows SUPER_ADMIN to fetch GET /api/admin/overview and paginated audit logs", async () => {
    const tok = await signSessionToken({
      sub: "11111111-1111-1111-1111-111111111111",
      email: "admin@globalhr.local",
      name: "Super Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });
    cookieJar.set(SESSION_COOKIE_NAME, tok);

    const overview = await adminOverviewGET();
    expect(overview.status).toBe(200);
    const overviewData = await overview.json();
    expect(overviewData.metrics).toBeDefined();
    expect(typeof overviewData.metrics.totalUsers).toBe("number");

    const audit = await adminAuditLogsGET(
      new NextRequest("http://localhost:3000/api/admin/audit-logs?page=1&limit=5")
    );
    expect(audit.status).toBe(200);
    const auditData = await audit.json();
    expect(Array.isArray(auditData.logs)).toBe(true);
    expect(auditData.pagination.page).toBe(1);
    expect(auditData.pagination.limit).toBe(5);
  });

  it("rejects malformed UUIDs with 400 across all admin PATCH handlers", async () => {
    const tok = await signSessionToken({
      sub: "11111111-1111-1111-1111-111111111111",
      email: "admin@globalhr.local",
      name: "Super Admin",
      role: "SUPER_ADMIN",
      organizationId: null,
    });
    cookieJar.set(SESSION_COOKIE_NAME, tok);

    expect(
      (
        await adminUsersPATCH(
          makeJsonReq("http://localhost:3000/api/admin/users/bad", "PATCH", { name: "X" }),
          { params: Promise.resolve({ id: "bad-uuid" }) }
        )
      ).status
    ).toBe(400);

    expect(
      (
        await adminTrialsPATCH(
          makeJsonReq("http://localhost:3000/api/admin/trials/bad", "PATCH", { extendDays: 7 }),
          { params: Promise.resolve({ id: "bad-uuid" }) }
        )
      ).status
    ).toBe(400);

    expect(
      (
        await adminContactsPATCH(
          makeJsonReq("http://localhost:3000/api/admin/contacts/bad", "PATCH", {
            status: "RESOLVED",
          }),
          { params: Promise.resolve({ id: "bad-uuid" }) }
        )
      ).status
    ).toBe(400);

    expect(
      (
        await adminPlansPATCH(
          makeJsonReq("http://localhost:3000/api/admin/plans/bad", "PATCH", { name: "Pro" }),
          { params: Promise.resolve({ id: "bad-uuid" }) }
        )
      ).status
    ).toBe(400);
  });
});
