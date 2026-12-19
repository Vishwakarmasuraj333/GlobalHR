import { describe, it, expect, afterAll } from "vitest";
import { RoleSlug, UserStatus, ContactStatus, ApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getRolePermissions, hasPermission } from "@/lib/auth/rbac";
import { registerStandardAccount } from "@/services/registration.service";
import { ServiceError } from "@/services/trial.service";
import { recordAuditLog } from "@/services/audit.service";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";
import { hashPassword, verifyPassword } from "@/lib/security/password";

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
const createdUserIds: string[] = [];
const createdOrgIds: string[] = [];
const createdContactIds: string[] = [];
const createdAuditIds: string[] = [];

afterAll(async () => {
  if (createdAuditIds.length > 0) {
    await prisma.auditLog.deleteMany({ where: { id: { in: createdAuditIds } } });
  }
  if (createdContactIds.length > 0) {
    await prisma.contactMessage.deleteMany({ where: { id: { in: createdContactIds } } });
  }
  if (createdUserIds.length > 0) {
    await prisma.auditLog.deleteMany({ where: { actorId: { in: createdUserIds } } });
    await prisma.emailVerificationToken.deleteMany({
      where: { userId: { in: createdUserIds } },
    });
    await prisma.passwordResetToken.deleteMany({
      where: { userId: { in: createdUserIds } },
    });
    await prisma.vendor.deleteMany({ where: { userId: { in: createdUserIds } } });
    await prisma.supportAccount.deleteMany({ where: { userId: { in: createdUserIds } } });
    await prisma.partner.deleteMany({ where: { userId: { in: createdUserIds } } });
    await prisma.registration.deleteMany({ where: { userId: { in: createdUserIds } } });
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  }
  if (createdOrgIds.length > 0) {
    await prisma.trial.deleteMany({ where: { organizationId: { in: createdOrgIds } } });
    await prisma.subscription.deleteMany({
      where: { organizationId: { in: createdOrgIds } },
    });
    await prisma.organization.deleteMany({ where: { id: { in: createdOrgIds } } });
  }
  await prisma.$disconnect();
});

describe("Database Connectivity & RBAC Matrix (Real PostgreSQL)", () => {
  it("responds to raw SELECT 1 health query", async () => {
    const rows = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    expect(Number(rows[0].ok)).toBe(1);
  });

  it("contains all 7 system roles in PostgreSQL", async () => {
    const roles = await prisma.role.findMany();
    const slugs = roles.map((r) => r.slug);
    for (const expected of [
      RoleSlug.SUPER_ADMIN,
      RoleSlug.ADMIN,
      RoleSlug.HR_MANAGER,
      RoleSlug.EMPLOYEE,
      RoleSlug.VENDOR,
      RoleSlug.SUPPORT,
      RoleSlug.PARTNER,
    ]) {
      expect(slugs).toContain(expected);
    }
  });

  it("returns permission list for ADMIN role from database", async () => {
    const perms = await getRolePermissions(RoleSlug.ADMIN);
    expect(perms.length).toBeGreaterThan(0);
  });

  it("grants SUPER_ADMIN access to any permission check", async () => {
    expect(await hasPermission(RoleSlug.SUPER_ADMIN, "users.write")).toBe(true);
    expect(await hasPermission(RoleSlug.SUPER_ADMIN, "plans.write")).toBe(true);
    expect(await hasPermission(RoleSlug.SUPER_ADMIN, "audit.read")).toBe(true);
  });

  it("denies admin permissions to EMPLOYEE, VENDOR, SUPPORT, and PARTNER", async () => {
    for (const role of [
      RoleSlug.EMPLOYEE,
      RoleSlug.VENDOR,
      RoleSlug.SUPPORT,
      RoleSlug.PARTNER,
    ]) {
      expect(await hasPermission(role, "users.write")).toBe(false);
      expect(await hasPermission(role, "plans.write")).toBe(false);
    }
  });

  it("lists active plans ordered by sortOrder with transparent free-trial pricing", async () => {
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    expect(plans.length).toBeGreaterThanOrEqual(1);
    const trialPlan = plans.find((p) => p.slug === "free-trial");
    expect(trialPlan).toBeDefined();
    expect(trialPlan?.trialDurationDays).toBe(14);
    expect(trialPlan?.monthlyPriceCents).toBe(0);
  });
});

describe("ContactMessage Full CRUD (Real PostgreSQL)", () => {
  let msgId = "";

  it("creates a contact message record", async () => {
    const rec = await prisma.contactMessage.create({
      data: {
        fullName: "DB Test Sender",
        email: `contact-${suffix}@example.com`,
        company: "Acme DB Tests",
        subject: "Enquiry CRUD Test",
        message: "Contact Number: +44 20 7946 0000\n\nTesting persistence.",
        ipAddress: "127.0.0.1",
      },
    });
    msgId = rec.id;
    createdContactIds.push(rec.id);
    expect(rec.status).toBe(ContactStatus.NEW);
  });

  it("reads back the created contact message", async () => {
    const found = await prisma.contactMessage.findUnique({ where: { id: msgId } });
    expect(found?.fullName).toBe("DB Test Sender");
    expect(found?.message).toContain("+44 20 7946 0000");
  });

  it("updates contact message status and adminNote", async () => {
    const updated = await prisma.contactMessage.update({
      where: { id: msgId },
      data: { status: ContactStatus.RESOLVED, adminNote: "Replied with demo link." },
    });
    expect(updated.status).toBe(ContactStatus.RESOLVED);
    expect(updated.adminNote).toBe("Replied with demo link.");
  });

  it("throws P2025 when updating a non-existent contact UUID", async () => {
    await expect(
      prisma.contactMessage.update({
        where: { id: "00000000-0000-0000-0000-000000000000" },
        data: { status: ContactStatus.ARCHIVED },
      })
    ).rejects.toMatchObject({ code: "P2025" });
  });
});

describe("Account Registration Service Flows (Real PostgreSQL)", () => {
  it("registers a STANDARD account with org, member, trial, and verification token", async () => {
    const email = `std-${suffix}@example.com`;
    const res = await registerStandardAccount({
      type: "STANDARD",
      name: "Standard User",
      email,
      companyName: `StdCorp ${suffix}`,
      password: "StrongPassword1",
      ipAddress: "127.0.0.1",
    });
    createdUserIds.push(res.user.id);
    createdOrgIds.push(res.organization.id);
    expect(res.roleSlug).toBe(RoleSlug.HR_MANAGER);
    const tokenCount = await prisma.emailVerificationToken.count({
      where: { userId: res.user.id },
    });
    expect(tokenCount).toBe(1);
  });

  it("rejects duplicate email registration with 409 ServiceError", async () => {
    const email = `std-${suffix}@example.com`;
    await expect(
      registerStandardAccount({
        type: "STANDARD",
        name: "Dup User",
        email,
        companyName: "DupCorp",
        password: "StrongPassword1",
      })
    ).rejects.toThrow(ServiceError);
  });

  it("registers a VENDOR account with pending vendor profile", async () => {
    const email = `vendor-${suffix}@example.com`;
    const res = await registerStandardAccount({
      type: "VENDOR",
      name: "Vendor Rep",
      email,
      companyName: `VendorCorp ${suffix}`,
      password: "StrongPassword1",
      vendor: {
        category: "Payroll",
        description: "Cloud payroll connector for UK SMEs.",
        website: "https://vendor.example.com",
      },
    });
    createdUserIds.push(res.user.id);
    createdOrgIds.push(res.organization.id);
    expect(res.roleSlug).toBe(RoleSlug.VENDOR);

    const profile = await prisma.vendor.findUnique({ where: { userId: res.user.id } });
    expect(profile?.status).toBe(ApplicationStatus.PENDING);
    expect(profile?.category).toBe("Payroll");
  });

  it("registers a SUPPORT account with pending support profile", async () => {
    const email = `support-${suffix}@example.com`;
    const res = await registerStandardAccount({
      type: "SUPPORT",
      name: "Support Agent",
      email,
      companyName: `SupportCorp ${suffix}`,
      password: "StrongPassword1",
      support: {
        specialty: "Onboarding",
        experience: "5 years supporting HR SaaS rollouts.",
      },
    });
    createdUserIds.push(res.user.id);
    createdOrgIds.push(res.organization.id);
    expect(res.roleSlug).toBe(RoleSlug.SUPPORT);

    const profile = await prisma.supportAccount.findUnique({
      where: { userId: res.user.id },
    });
    expect(profile?.specialty).toBe("Onboarding");
  });

  it("registers a PARTNER account with unique formatted partnerCode", async () => {
    const email = `partner-${suffix}@example.com`;
    const res = await registerStandardAccount({
      type: "PARTNER",
      name: "Partner Lead",
      email,
      companyName: `PartnerCo ${suffix}`,
      password: "StrongPassword1",
      partner: {
        region: "EMEA",
        website: "https://partner.example.com",
        notes: "Managing 25 SMB clients.",
      },
    });
    createdUserIds.push(res.user.id);
    createdOrgIds.push(res.organization.id);
    expect(res.roleSlug).toBe(RoleSlug.PARTNER);
    expect(res.partnerCode).toMatch(/^GHR-[A-Z0-9]{6}[A-F0-9]{6}$/);
  });

  it("supports password reset token consumption & sibling invalidation in a transaction", async () => {
    const userId = createdUserIds[0];
    const t1 = generateOpaqueToken(32);
    const t2 = generateOpaqueToken(32);
    const exp = new Date(Date.now() + 3600_000);

    await prisma.passwordResetToken.createMany({
      data: [
        { userId, tokenHash: hashToken(t1), expiresAt: exp },
        { userId, tokenHash: hashToken(t2), expiresAt: exp },
      ],
    });

    const newHash = await hashPassword("RotatedPass99");
    const now = new Date();
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash, status: UserStatus.ACTIVE },
      }),
      prisma.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      }),
    ]);

    const updated = await prisma.user.findUnique({ where: { id: userId } });
    expect(await verifyPassword("RotatedPass99", updated?.passwordHash ?? "")).toBe(true);
    const unused = await prisma.passwordResetToken.count({
      where: { userId, usedAt: null },
    });
    expect(unused).toBe(0);
  });

  it("activates PENDING_VERIFICATION user upon email verification", async () => {
    const userId = createdUserIds[1];
    await prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.PENDING_VERIFICATION, emailVerifiedAt: null },
    });
    const tok = await prisma.emailVerificationToken.findFirst({
      where: { userId, usedAt: null },
    });
    expect(tok).not.toBeNull();
    if (tok) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
        }),
        prisma.emailVerificationToken.update({
          where: { id: tok.id },
          data: { usedAt: new Date() },
        }),
      ]);
      const refreshed = await prisma.user.findUnique({ where: { id: userId } });
      expect(refreshed?.status).toBe(UserStatus.ACTIVE);
      expect(refreshed?.emailVerifiedAt).not.toBeNull();
    }
  });

  it("enforces unique email constraint (P2002) directly in PostgreSQL", async () => {
    const existing = await prisma.user.findUnique({ where: { id: createdUserIds[0] } });
    await expect(
      prisma.user.create({
        data: {
          email: existing!.email,
          name: "Collision",
          passwordHash: "x",
          roleId: existing!.roleId,
        },
      })
    ).rejects.toMatchObject({ code: "P2002" });
  });

  it("writes and paginates audit logs with case-insensitive action filter", async () => {
    const actionTag = `TEST_AUDIT_${suffix}`;
    await recordAuditLog({
      action: actionTag,
      entityType: "Test",
      details: { step: 1 },
      ipAddress: "127.0.0.1",
    });
    const found = await prisma.auditLog.findMany({
      where: { action: { contains: actionTag.toLowerCase(), mode: "insensitive" } },
      take: 10,
      skip: 0,
    });
    expect(found.length).toBeGreaterThanOrEqual(1);
    for (const row of found) createdAuditIds.push(row.id);
  });
});
