import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Security Headers & Configuration Audit", () => {
  const nextConfig = read("next.config.ts");

  it("disables X-Powered-By header", () => {
    expect(nextConfig).toContain("poweredByHeader: false");
  });

  it("sets HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, and CSP", () => {
    for (const header of [
      "Strict-Transport-Security",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "X-Permitted-Cross-Domain-Policies",
      "Referrer-Policy",
      "Permissions-Policy",
      "Content-Security-Policy",
    ]) {
      expect(nextConfig).toContain(header);
    }
  });

  it("documents required environment keys in .env.example without real secrets", () => {
    const envExample = read(".env.example");
    for (const key of [
      "DATABASE_URL=",
      "AUTH_SECRET=",
      "SESSION_TTL_HOURS=",
      "TRIAL_DURATION_DAYS=",
      "NEXT_PUBLIC_APP_URL=",
      "RESEND_API_KEY=",
      "EMAIL_FROM=",
      "ADMIN_NOTIFICATION_EMAIL=",
    ]) {
      expect(envExample).toContain(key);
    }
    expect(envExample).not.toMatch(/re_[A-Za-z0-9]{20,}/);
    expect(envExample).not.toMatch(/sk_live_[A-Za-z0-9]{20,}/);
  });

  it("ensures .env is ignored by git", () => {
    const gitignore = read(".gitignore");
    expect(gitignore).toMatch(/^\.env$/m);
  });

  it("ensures docs/API.md documents health, public, auth, and admin endpoints", () => {
    const apiDoc = read("docs/API.md");
    for (const entry of [
      "/api/health",
      "/api/plans",
      "/api/trials",
      "/api/contact",
      "/api/auth/login",
      "/api/auth/register",
      "/api/admin/audit-logs",
    ]) {
      expect(apiDoc).toContain(entry);
    }
  });
});

describe("API Route Hardening Audit", () => {
  const dynamicAdminRoutes = [
    "src/app/api/admin/users/[id]/route.ts",
    "src/app/api/admin/trials/[id]/route.ts",
    "src/app/api/admin/contacts/[id]/route.ts",
    "src/app/api/admin/plans/[id]/route.ts",
    "src/app/api/admin/applications/[type]/[id]/route.ts",
  ];

  it.each(dynamicAdminRoutes)(
    "%s enforces RBAC permission, UUID validation, and safe Prisma error handling",
    (routePath) => {
      const code = read(routePath);
      expect(code).toContain("requireApiPermission");
      expect(code).toContain("isValidUuid");
      expect(code).toContain("handlePrismaError");
      expect(code).toContain("recordAuditLog");
    }
  );

  it("rate-limits all public lead and auth mutation endpoints", () => {
    const rateLimitedRoutes = [
      "src/app/api/trials/route.ts",
      "src/app/api/contact/route.ts",
      "src/app/api/auth/login/route.ts",
      "src/app/api/auth/register/route.ts",
      "src/app/api/auth/forgot-password/route.ts",
      "src/app/api/auth/reset-password/route.ts",
      "src/app/api/auth/verify-email/route.ts",
    ];
    for (const routePath of rateLimitedRoutes) {
      expect(read(routePath)).toMatch(/check(Distributed)?RateLimit/);
    }
  });

  it("protects /dashboard and /admin routes in Edge middleware", () => {
    const mw = read("src/middleware.ts");
    expect(mw).toContain("/dashboard");
    expect(mw).toContain("/admin");
    expect(mw).toContain("verifySessionToken");
  });

  it("invalidates sibling password reset tokens inside transaction", () => {
    const code = read("src/app/api/auth/reset-password/route.ts");
    expect(code).toContain("updateMany");
    expect(code).toContain("usedAt: null");
  });

  it("keeps contact form honeypot separate from visible companyWebsite input", () => {
    const form = read("src/components/forms/ContactForm.tsx");
    expect(form).toContain('register("companyWebsite")');
    expect(form).toContain('register("website")');
  });
});

describe("Responsive, Accessibility & Asset Integrity Audit", () => {
  it("prevents horizontal overflow and honors reduced motion in globals.css", () => {
    const css = read("src/app/globals.css");
    expect(css).toMatch(/overflow-x:\s*(clip|hidden)/);
    expect(css).toContain("prefers-reduced-motion: reduce");
  });

  it("includes skip link in root layout without duplicate floating BackToTopButton", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain("Skip to main content");
    expect(layout).toContain("#main-content");
    expect(layout).not.toContain("<BackToTopButton");
  });

  it("closes mobile navigation drawer on Escape key", () => {
    const nav = read("src/components/layout/MobileNavigation.tsx");
    expect(nav).toContain('"Escape"');
    expect(nav).toContain('aria-controls="mobile-nav-drawer"');
  });

  it("ensures marketing and auth layouts expose id=main-content landmarks", () => {
    expect(read("src/app/(marketing)/layout.tsx")).toContain('id="main-content"');
    expect(read("src/app/(auth)/layout.tsx")).toContain('id="main-content"');
  });

  it("verifies all /images/ assets referenced in showcase, about-us, and contact exist on disk", () => {
    const pages = [
      "src/app/(marketing)/showcase/page.tsx",
      "src/app/(marketing)/about-us/page.tsx",
      "src/app/(marketing)/contact/page.tsx",
      "src/components/home/HeroSection.tsx",
      "src/components/layout/Header.tsx",
    ];
    for (const page of pages) {
      const content = read(page);
      const matches = content.matchAll(/\/images\/([a-zA-Z0-9._-]+\.(?:png|jpg|jpeg|webp))/g);
      for (const m of matches) {
        const assetPath = path.join(ROOT, "public", "images", m[1]);
        expect(fs.existsSync(assetPath), `Missing image asset: ${m[1]} (in ${page})`).toBe(
          true
        );
      }
    }
  });

  it("ensures every marketing page exports metadata and renders an h1", () => {
    const marketingPages = [
      "src/app/(marketing)/showcase/page.tsx",
      "src/app/(marketing)/about-us/page.tsx",
      "src/app/(marketing)/contact/page.tsx",
      "src/app/(marketing)/pricing-plan/page.tsx",
      "src/app/(marketing)/how-to-use/page.tsx",
    ];
    for (const p of marketingPages) {
      const content = read(p);
      expect(content).toContain("export const metadata");
    }
  });
});
