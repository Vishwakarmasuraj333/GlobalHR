import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { sendEmail, sendContactNotification } from "@/lib/email/mailer";

describe("Edge Middleware Authorization & Redirects", () => {
  it("allows public marketing routes without session cookie", async () => {
    for (const path of ["/", "/showcase", "/about-us", "/contact", "/pricing-plan", "/login"]) {
      const res = await middleware(new NextRequest(`http://localhost:3000${path}`));
      expect(res.status).toBe(200);
    }
  });

  it("redirects unauthenticated /dashboard requests to /login with next param", async () => {
    const res = await middleware(new NextRequest("http://localhost:3000/dashboard"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login?next=%2Fdashboard");
  });

  it("redirects unauthenticated /admin requests to /login with next param", async () => {
    const res = await middleware(new NextRequest("http://localhost:3000/admin"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login?next=%2Fadmin");
  });

  it("clears invalid session cookie and redirects to /login", async () => {
    const req = new NextRequest("http://localhost:3000/dashboard", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=corrupt.jwt.token` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
    expect(res.cookies.get(SESSION_COOKIE_NAME)?.value).toBe("");
  });

  it("redirects non-admin EMPLOYEE from /admin to /dashboard?error=forbidden", async () => {
    const token = await signSessionToken({
      sub: "emp-1",
      email: "emp@acme.com",
      name: "Emp",
      role: "EMPLOYEE",
      organizationId: null,
    });
    const req = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/dashboard?error=forbidden");
  });

  it("permits ADMIN and SUPER_ADMIN to access /admin", async () => {
    for (const role of ["ADMIN", "SUPER_ADMIN"] as const) {
      const token = await signSessionToken({
        sub: "adm-1",
        email: "adm@globalhr.local",
        name: "Admin",
        role,
        organizationId: null,
      });
      const req = new NextRequest("http://localhost:3000/admin", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
      });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    }
  });

  it("permits authenticated HR_MANAGER to access /dashboard", async () => {
    const token = await signSessionToken({
      sub: "hr-1",
      email: "hr@acme.com",
      name: "HR",
      role: "HR_MANAGER",
      organizationId: "org-1",
    });
    const req = new NextRequest("http://localhost:3000/dashboard", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(200);
  });
});

describe("Email Mailer Header Safety & Dev Logging", () => {
  it("strips CRLF header injection characters from email subject", async () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const res = await sendEmail({
      to: "user@example.com",
      subject: "Hello\r\nBcc: attacker@evil.com",
      html: "<p>Safe</p>",
      text: "Safe",
    });
    expect(res.provider).toBe("log");
    const logged = String(spy.mock.calls[0]?.[0] ?? "");
    const parsed = JSON.parse(logged);
    expect(parsed.subject).not.toContain("\r");
    expect(parsed.subject).not.toContain("\n");
    spy.mockRestore();
  });

  it("escapes HTML inside contact notification email payload", async () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const res = await sendContactNotification({
      fullName: "<script>alert(1)</script>",
      email: "xss@example.com",
      company: "Evil Inc",
      subject: "Test\r\nInject",
      message: "Body message",
    });
    expect(res.provider).toBe("log");
    const logged = JSON.parse(String(spy.mock.calls[0]?.[0] ?? "{}"));
    expect(logged.subject).toBe("[Contact] Test Inject");
    spy.mockRestore();
  });
});
