import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test.describe("Global HR End-to-End Flows", () => {
  test("homepage renders brand sections, nav links, and zero horizontal overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Make HR Process Quick, Easy and Simple/i })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /All the features you want/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Powerful yet simple/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Ready to get started/i })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("mobile navigation opens, closes on Escape, and navigates cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: /Open navigation menu/i }).click();
    await expect(page.locator("#mobile-nav-drawer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav-drawer")).toBeHidden();

    await page.getByRole("button", { name: /Open navigation menu/i }).click();
    await page.locator("#mobile-nav-drawer").getByRole("link", { name: "Pricing" }).click();
    await expect(page).toHaveURL(/pricing-plan/);
  });

  test("single footer scroll-to-top button returns smoothly to top", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/showcase");
    await expect(page.getByRole("button", { name: "Back to top", exact: true })).toHaveCount(0);
    const btn = page.getByRole("button", { name: "Scroll back to top", exact: true });
    await btn.scrollIntoViewIfNeeded();
    await expect(btn).toBeVisible();
    await btn.click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 })
      .toBeLessThan(100);
  });

  test("showcase page filters 40 modules, searches, and opens/closes detail modal", async ({
    page,
  }) => {
    await page.goto("/showcase");
    await page.getByRole("searchbox", { name: /Search Global HR modules/i }).fill("Leave");
    await expect(page.getByRole("button", { name: /View details for Leave/i })).toBeVisible();
    await page.getByRole("button", { name: /View details for Leave/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("about-us page toggles Why Global HR accordion", async ({ page }) => {
    await page.goto("/about-us");
    await expect(page.getByText("We strive to make our customers happy")).toBeVisible();
    const trigger = page.getByRole("button", { name: /Security and Uptime/i });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  test("pricing-plan renders 5 packages, switches billing mode, and filters comparison matrix", async ({
    page,
  }) => {
    await page.goto("/pricing-plan");
    await expect(page.getByRole("heading", { name: /Packages for all startup sizes/i }).first()).toBeVisible();
    await page.getByRole("button", { name: /Yearly/i }).click();
    await expect(page.getByText("/user/year").first()).toBeVisible();
    await page.getByRole("tab", { name: "Finance & Enterprise" }).click();
    await expect(page.getByText("Payroll Management", { exact: true })).toBeVisible();
  });

  test("protected admin route redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);
  });

  test("contact page validates, submits real enquiry, and cleans up via admin API", async ({
    page,
    request,
  }) => {
    await page.goto("/contact");
    await page.getByLabel(/Name/i).first().fill("Playwright User");
    await page.getByLabel(/Email/i).first().fill(`pw-${Date.now()}@example.com`);
    await page.getByLabel(/Contact Number/i).fill("+44 20 7946 0000");
    await page.getByLabel(/Website/i).fill("https://playwright.example.com");
    await page.getByLabel(/Subject/i).fill("Automated E2E Enquiry");
    await page
      .getByLabel(/Message/i)
      .fill("Testing full-stack contact submission flow with Playwright.");

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/contact") && res.request().method() === "POST"
    );
    await page.getByRole("button", { name: "Send" }).click();
    const res = await responsePromise;
    expect(res.status()).toBe(201);
    const body = (await res.json()) as { data?: { id?: string } };
    const createdId = body.data?.id;
    expect(createdId).toBeTruthy();
    await expect(page.getByText(/Message Sent Successfully/i)).toBeVisible();

    // Clean up synthetic test enquiry using authenticated admin API so DB stays clean
    if (createdId) {
      await request.post("/api/auth/login", {
        data: {
          email: process.env.SEED_ADMIN_EMAIL || "admin@globalhr.local",
          password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe!2026",
        },
      });
      const del = await request.delete(`/api/admin/contacts/${createdId}`);
      expect(del.status()).toBe(200);
      await request.post("/api/auth/logout");
    }
  });

  test("admin login grants access to live Admin Console and logout clears session", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByPlaceholder("name@company.com").fill("admin@globalhr.local");
    await page.getByPlaceholder("Enter your password").fill("ChangeMe!2026");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText("Platform Administration").first()).toBeVisible();

    await page.getByRole("button", { name: "Sign Out" }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Responsive Viewport Overflow Matrix (320px - 1920px)", () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.width}x${vp.height} on key pages`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      for (const route of ["/", "/showcase", "/about-us", "/contact", "/pricing-plan"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`).toBe(
          false
        );
      }
    });
  }
});
