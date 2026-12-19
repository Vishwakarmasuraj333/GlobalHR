import { describe, it, expect } from "vitest";
import {
  cn,
  slugify,
  formatDate,
  formatDateTime,
  formatPriceCents,
  getDaysRemaining,
} from "@/lib/utils";
import { siteConfig } from "@/config/site";
import {
  SHOWCASE_CATEGORIES,
  SHOWCASE_MODULES,
  SHOWCASE_SERVICE_PILLARS,
} from "@/config/showcase-modules";

describe("Utility Functions", () => {
  it("merges conflicting Tailwind classes cleanly via cn", () => {
    expect(cn("px-2 py-1", "px-6")).toBe("py-1 px-6");
  });

  it("ignores falsy class values in cn", () => {
    expect(cn("block", false, null, undefined, "text-sm")).toBe("block text-sm");
  });

  it("slugifies company names with symbols and spacing", () => {
    expect(slugify("  Acme HR & Payroll Ltd.!! ")).toBe("acme-hr-payroll-ltd");
  });

  it("truncates slugs to 80 characters", () => {
    expect(slugify("Global Human Resources ".repeat(8)).length).toBeLessThanOrEqual(80);
  });

  it("handles empty slugify input", () => {
    expect(slugify("---")).toBe("");
  });

  it("formats valid Date and ISO string in formatDate", () => {
    expect(formatDate(new Date("2026-06-15T12:00:00Z"))).toContain("2026");
    expect(formatDate("2026-06-15T12:00:00Z")).toContain("Jun");
  });

  it("returns em-dash for null, undefined, or invalid dates", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDateTime(null)).toBe("—");
    expect(formatDateTime("bad")).toBe("—");
  });

  it("formats date-time strings including year", () => {
    expect(formatDateTime("2026-06-15T14:30:00Z")).toContain("2026");
  });

  it("formats prices accurately for free, custom, USD, and GBP", () => {
    expect(formatPriceCents(null)).toBe("Custom Quote");
    expect(formatPriceCents(undefined)).toBe("Custom Quote");
    expect(formatPriceCents(0)).toBe("Free");
    expect(formatPriceCents(4900, "USD")).toBe("$49");
    expect(formatPriceCents(2900, "GBP")).toBe("£29");
  });

  it("calculates positive days remaining for future expiry", () => {
    const in5Days = new Date(Date.now() + 5 * 86_400_000);
    expect(getDaysRemaining(in5Days)).toBeGreaterThanOrEqual(5);
    expect(getDaysRemaining(in5Days)).toBeLessThanOrEqual(6);
  });

  it("clamps past expiry dates to 0 days remaining", () => {
    const past = new Date(Date.now() - 3 * 86_400_000);
    expect(getDaysRemaining(past)).toBe(0);
  });
});

describe("Site Configuration Integrity", () => {
  it("contains required brand metadata", () => {
    expect(siteConfig.name).toBe("Global HR");
    expect(siteConfig.trialDurationDays).toBeGreaterThan(0);
    expect(siteConfig.copyrightYear).toBeGreaterThanOrEqual(2026);
  });

  it("defines unique internal header navigation links starting with /", () => {
    const hrefs = siteConfig.headerNav.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) {
      expect(href.startsWith("/")).toBe(true);
    }
  });

  it("includes Showcase, Who we are, Reach us, and Web Login in header nav", () => {
    const hrefs = siteConfig.headerNav.map((i) => i.href);
    expect(hrefs).toContain("/showcase");
    expect(hrefs).toContain("/about-us");
    expect(hrefs).toContain("/contact");
    expect(hrefs).toContain("/login");
  });

  it("defines valid internal footer quick links with no duplicates", () => {
    const hrefs = siteConfig.footerQuickLinks.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(href.startsWith("/")).toBe(true);
  });

  it("defines valid internal footer application links", () => {
    for (const link of siteConfig.footerApplicationLinks) {
      expect(link.href.startsWith("/")).toBe(true);
      expect(link.label.length).toBeGreaterThan(0);
    }
  });

  it("defines valid internal footer partner links", () => {
    for (const link of siteConfig.footerPartnerLinks) {
      expect(link.href.startsWith("/")).toBe(true);
    }
  });

  it("uses HTTPS for all external social links", () => {
    for (const s of siteConfig.socialLinks) {
      expect(s.href.startsWith("https://")).toBe(true);
    }
  });
});

describe("Showcase Modules Dataset Integrity", () => {
  it("contains exactly 40 integrated modules", () => {
    expect(SHOWCASE_MODULES.length).toBe(40);
  });

  it("has strictly unique module IDs and names", () => {
    expect(new Set(SHOWCASE_MODULES.map((m) => m.id)).size).toBe(40);
    expect(new Set(SHOWCASE_MODULES.map((m) => m.name)).size).toBe(40);
  });

  it("assigns every module to a declared category", () => {
    const valid = new Set(SHOWCASE_CATEGORIES.filter((c) => c.id !== "all").map((c) => c.id));
    for (const mod of SHOWCASE_MODULES) {
      expect(valid.has(mod.category)).toBe(true);
    }
  });

  it("gives every category at least one module", () => {
    for (const cat of SHOWCASE_CATEGORIES.filter((c) => c.id !== "all")) {
      const count = SHOWCASE_MODULES.filter((m) => m.category === cat.id).length;
      expect(count).toBeGreaterThan(0);
    }
  });

  it("gives every module a substantial summary and exactly 3 highlights", () => {
    for (const mod of SHOWCASE_MODULES) {
      expect(mod.summary.length).toBeGreaterThan(30);
      expect(mod.highlights.length).toBe(3);
      for (const h of mod.highlights) {
        expect(h.length).toBeGreaterThan(10);
      }
    }
  });

  it("includes key screenshot modules", () => {
    const names = SHOWCASE_MODULES.map((m) => m.name);
    for (const required of [
      "Dashboard",
      "Employee Manager",
      "Attendance",
      "Timesheet",
      "Leave",
      "Late Coming",
      "Outdoor Entries",
      "Survey",
      "Knowledge and Skills",
      "Achievement",
      "Performance",
      "Recruitment",
      "Over Time",
      "Mileage",
      "Device Manager Module",
      "Holiday Manager",
      "Shift Manager",
      "Policy Document Management",
      "Security Manager",
      "Profile and Permissions",
    ]) {
      expect(names).toContain(required);
    }
  });

  it("defines 4 unique service pillars branded for Global HR", () => {
    expect(SHOWCASE_SERVICE_PILLARS.length).toBe(4);
    expect(new Set(SHOWCASE_SERVICE_PILLARS.map((p) => p.id)).size).toBe(4);
    for (const p of SHOWCASE_SERVICE_PILLARS) {
      expect(p.description).not.toContain("over to People");
      expect(p.description).not.toContain("ensure People is");
    }
  });

  it("includes 'all' as the first showcase category", () => {
    expect(SHOWCASE_CATEGORIES[0].id).toBe("all");
  });
});
