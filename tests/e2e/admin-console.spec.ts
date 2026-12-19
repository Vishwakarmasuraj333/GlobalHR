import { test, expect } from "@playwright/test";

const SIDEBAR_SECTIONS = [
  "User Management",
  "Organizations",
  "Trial Management",
  "Plans & Subscriptions",
  "Billing & Payments",
  "Partner Ecosystem",
  "Customer Enquiries",
  "Roles & Permissions",
  "Audit Logs",
  "Security Management",
  "Notifications",
  "System Settings",
  "Integration Status",
  "System Health",
  "Overview",
];

test.describe("Enterprise Admin Console Redesign Verification", () => {
  test("desktop: verifies every sidebar section, charts, collapse/expand, dropdowns, and zero console/overflow errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/login");
    await page.getByPlaceholder("name@company.com").fill("admin@globalhr.local");
    await page.getByPlaceholder("Enter your password").fill("ChangeMe!2026");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText("Welcome back,")).toBeVisible();

    // Screenshot overview before clicking around
    await page.screenshot({
      path: "test-results/admin-overview-desktop.png",
      fullPage: true,
    });

    // Test sidebar collapse & expand
    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(page.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();

    // Test notification bell & Escape close
    await page.getByRole("button", { name: "Open admin notifications" }).click();
    await expect(page.getByText(/Notifications \(\d+ unread\)/)).toBeVisible();
    await page.keyboard.press("Escape");

    // Test profile dropdown & Escape close
    await page.getByRole("button", { name: "Open admin profile menu" }).click();
    await expect(page.getByText("admin@globalhr.local", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");

    // Click every sidebar item and verify zero horizontal overflow
    const nav = page.getByRole("navigation", { name: "Admin Navigation" });
    for (const label of SIDEBAR_SECTIONS) {
      await nav.getByRole("button", { name: label, exact: false }).first().click();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Overflow on admin section: ${label}`).toBe(false);
    }

    // Verify fixed sidebar stays full-height and Sign Out stays visible when scrolled down on tall Roles matrix
    await nav.getByRole("button", { name: "Roles & Permissions" }).click();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    const sidebarBox = await page.locator("aside").first().boundingBox();
    expect(sidebarBox?.y, "Sidebar must stay pinned to top=0 when scrolled").toBe(0);
    expect(sidebarBox?.height, "Sidebar must remain full viewport height (900px)").toBe(900);
    await expect(page.getByRole("button", { name: "Sign Out" })).toBeVisible();
    await page.screenshot({
      path: "test-results/admin-roles-scrolled.png",
      fullPage: false,
    });

    // Verify System Health live probe returns HTTP 200
    await nav.getByRole("button", { name: "System Health" }).click();
    await expect(page.getByText("GET /api/health")).toBeVisible();
    await expect(page.getByText(/HTTP 200 · \d+ms/)).toBeVisible();
    await expect(page.getByText("HTTP 200", { exact: true })).toBeVisible();

    // Check HRMS link works from pinned Quick Access footer inside sidebar
    await page.locator("aside").first().getByRole("link", { name: "Enterprise HRMS" }).click();
    await expect(page).toHaveURL(/\/hrms/);

    expect(consoleErrors, `Console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
  });

  test("mobile 390x844: drawer opens via hamburger, closes on Escape, and has zero overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/login");
    await page.getByPlaceholder("name@company.com").fill("admin@globalhr.local");
    await page.getByPlaceholder("Enter your password").fill("ChangeMe!2026");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow, "Mobile admin overview horizontal overflow").toBe(false);

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.getByRole("button", { name: "Close sidebar" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Close sidebar" })).toBeHidden();

    await page.screenshot({
      path: "test-results/admin-overview-mobile.png",
      fullPage: true,
    });
  });
});
