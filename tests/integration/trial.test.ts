import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/lib/db/prisma";
import { createFreeTrialRegistration, ServiceError } from "@/services/trial.service";
import { hasPermission } from "@/lib/auth/rbac";

const testEmail = `integration-trial-${Date.now()}@example.com`;
let createdOrgId: string | null = null;
let createdUserEmail: string | null = null;

afterAll(async () => {
  // Clean up synthetic test records
  if (createdUserEmail) {
    await prisma.trial.deleteMany({ where: { contactEmail: createdUserEmail } });
    await prisma.registration.deleteMany({ where: { email: createdUserEmail } });
    await prisma.user.deleteMany({ where: { email: createdUserEmail } });
  }
  if (createdOrgId) {
    await prisma.subscription.deleteMany({ where: { organizationId: createdOrgId } });
    await prisma.organization.deleteMany({ where: { id: createdOrgId } });
  }
  await prisma.$disconnect();
});

describe("Database & Service Integration (PostgreSQL via Prisma)", () => {
  it("seeds roles, permissions, and plans properly", async () => {
    const roles = await prisma.role.findMany();
    expect(roles.length).toBeGreaterThanOrEqual(7);

    const plans = await prisma.plan.findMany({ where: { isActive: true } });
    expect(plans.some((p) => p.slug === "free-trial")).toBe(true);

    expect(await hasPermission("SUPER_ADMIN", "plans.write")).toBe(true);
    expect(await hasPermission("EMPLOYEE", "admin.access")).toBe(false);
  });

  it("creates a real 14-day free trial, org, user, subscription & prevents duplicates", async () => {
    createdUserEmail = testEmail;
    const result = await createFreeTrialRegistration({
      name: "Integration Tester",
      email: testEmail,
      companyName: "TestCorp Integration",
      sourceForm: "cta_section",
    });

    createdOrgId = result.organizationId;
    expect(result.trialId).toBeTruthy();
    expect(result.trialDurationDays).toBe(14);

    const savedTrial = await prisma.trial.findUnique({
      where: { contactEmail: testEmail },
    });
    expect(savedTrial).not.toBeNull();
    expect(savedTrial?.sourceForm).toBe("cta_section");

    const savedOrg = await prisma.organization.findUnique({
      where: { id: result.organizationId },
    });
    expect(savedOrg?.status).toBe("TRIAL");

    // Duplicate registration MUST be rejected with 409
    await expect(
      createFreeTrialRegistration({
        name: "Duplicate Tester",
        email: testEmail,
        companyName: "TestCorp Integration",
        sourceForm: "footer",
      })
    ).rejects.toThrow(ServiceError);
  });
});
