import { PrismaClient, RoleSlug, UserStatus, OrganizationStatus, SubscriptionStatus, BillingInterval, TrialStatus, ApplicationStatus, ContactStatus, RegistrationType, RegistrationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: "dashboard.access", name: "Access Dashboard", module: "dashboard" },
  { key: "admin.access", name: "Access Admin Console", module: "admin" },
  { key: "users.read", name: "View Users", module: "users" },
  { key: "users.write", name: "Manage Users", module: "users" },
  { key: "organizations.read", name: "View Organizations", module: "organizations" },
  { key: "organizations.write", name: "Manage Organizations", module: "organizations" },
  { key: "trials.read", name: "View Trials", module: "trials" },
  { key: "trials.write", name: "Manage Trials", module: "trials" },
  { key: "plans.read", name: "View Plans", module: "billing" },
  { key: "plans.write", name: "Manage Plans", module: "billing" },
  { key: "subscriptions.read", name: "View Subscriptions", module: "billing" },
  { key: "subscriptions.write", name: "Manage Subscriptions", module: "billing" },
  { key: "vendors.read", name: "View Vendors", module: "ecosystem" },
  { key: "vendors.write", name: "Manage Vendors", module: "ecosystem" },
  { key: "support.read", name: "View Support Accounts", module: "ecosystem" },
  { key: "support.write", name: "Manage Support Accounts", module: "ecosystem" },
  { key: "partners.read", name: "View Partners", module: "ecosystem" },
  { key: "partners.write", name: "Manage Partners", module: "ecosystem" },
  { key: "contacts.read", name: "View Contact Enquiries", module: "contacts" },
  { key: "contacts.write", name: "Manage Contact Enquiries", module: "contacts" },
  { key: "roles.read", name: "View Roles & Permissions", module: "rbac" },
  { key: "roles.write", name: "Manage Roles & Permissions", module: "rbac" },
  { key: "audit.read", name: "View Audit Logs", module: "audit" },
  { key: "partner.portal", name: "Access Partner Portal", module: "partner" },
];

const ROLES: Array<{
  slug: RoleSlug;
  name: string;
  description: string;
  permissions: string[];
}> = [
  {
    slug: RoleSlug.SUPER_ADMIN,
    name: "Super Admin",
    description: "Unrestricted platform administrator with full RBAC and billing control.",
    permissions: PERMISSIONS.map((p) => p.key),
  },
  {
    slug: RoleSlug.ADMIN,
    name: "Admin",
    description: "Platform administrator managing users, organizations, trials, and enquiries.",
    permissions: [
      "dashboard.access",
      "admin.access",
      "users.read",
      "users.write",
      "organizations.read",
      "organizations.write",
      "trials.read",
      "trials.write",
      "plans.read",
      "subscriptions.read",
      "subscriptions.write",
      "vendors.read",
      "vendors.write",
      "support.read",
      "support.write",
      "partners.read",
      "partners.write",
      "contacts.read",
      "contacts.write",
      "roles.read",
      "audit.read",
    ],
  },
  {
    slug: RoleSlug.HR_MANAGER,
    name: "HR Manager",
    description: "Organization HR administrator managing people operations and analytics.",
    permissions: ["dashboard.access", "organizations.read", "trials.read", "plans.read", "subscriptions.read"],
  },
  {
    slug: RoleSlug.EMPLOYEE,
    name: "Employee",
    description: "Standard organization employee with self-service dashboard access.",
    permissions: ["dashboard.access", "plans.read"],
  },
  {
    slug: RoleSlug.VENDOR,
    name: "Vendor",
    description: "Approved marketplace or service vendor account.",
    permissions: ["dashboard.access", "vendors.read"],
  },
  {
    slug: RoleSlug.SUPPORT,
    name: "Support",
    description: "Support specialist account with enquiry read/write access.",
    permissions: ["dashboard.access", "support.read", "contacts.read", "contacts.write"],
  },
  {
    slug: RoleSlug.PARTNER,
    name: "Partner",
    description: "Authorized Global HR channel or implementation partner.",
    permissions: ["dashboard.access", "partner.portal", "plans.read"],
  },
];

// IMPORTANT: Only the free 14-day trial explicitly confirmed on the reference website
// carries a numeric price ($0). Commercial plans use custom/quote-based pricing so we
// never fabricate undocumented prices.
const PLANS = [
  {
    slug: "free-trial",
    name: "14-Day Free Trial",
    tagline: "Try Global HR risk-free for 14 days. No credit card, no hassle.",
    description:
      "Full evaluation access to Global HR analytics, performance management, talent management, and secure document storage.",
    monthlyPriceCents: 0,
    yearlyPriceCents: 0,
    currency: "USD",
    isCustomPricing: false,
    isTrialPlan: true,
    trialDurationDays: 14,
    maxEmployees: 50,
    features: [
      "HR analytics & workforce dashboards",
      "Performance management & goal alignment",
      "Talent management & engagement tools",
      "Centralised secure HR document storage",
      "Full reporting and visibility",
      "Email & onboarding guidance",
    ],
    isActive: true,
    isHighlighted: true,
    sortOrder: 1,
  },
  {
    slug: "business",
    name: "Business",
    tagline: "Tailored for growing organisations standardising HR operations.",
    description:
      "Complete HR software suite configured to your headcount, workflows, and compliance requirements. Request a tailored quote from our team.",
    monthlyPriceCents: null,
    yearlyPriceCents: null,
    currency: "USD",
    isCustomPricing: true,
    isTrialPlan: false,
    trialDurationDays: 14,
    maxEmployees: 250,
    features: [
      "Everything in the 14-Day Free Trial",
      "Custom HR workflows & approval chains",
      "Dedicated onboarding specialist",
      "Role-based access permissions",
      "Multi-department reporting exports",
      "Priority business support",
    ],
    isActive: true,
    isHighlighted: false,
    sortOrder: 2,
  },
  {
    slug: "enterprise",
    name: "Enterprise",
    tagline: "Built for multi-entity enterprises requiring scale and governance.",
    description:
      "Enterprise deployment with custom SLAs, multi-organization controls, audit logging, and dedicated partner support.",
    monthlyPriceCents: null,
    yearlyPriceCents: null,
    currency: "USD",
    isCustomPricing: true,
    isTrialPlan: false,
    trialDurationDays: 14,
    maxEmployees: null,
    features: [
      "Everything in Business",
      "Unlimited employees & departments",
      "Comprehensive audit logs & governance",
      "Custom integrations & SSO readiness",
      "Dedicated account manager",
      "Partner implementation support",
    ],
    isActive: true,
    isHighlighted: false,
    sortOrder: 3,
  },
];

async function main() {
  console.log("[seed] Seeding permissions...");
  const permMap = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { key: perm.key },
      update: { name: perm.name, module: perm.module },
      create: perm,
    });
    permMap.set(record.key, record.id);
  }

  console.log("[seed] Seeding roles and role permissions...");
  const roleMap = new Map<RoleSlug, string>();
  for (const role of ROLES) {
    const record = await prisma.role.upsert({
      where: { slug: role.slug },
      update: { name: role.name, description: role.description },
      create: {
        slug: role.slug,
        name: role.name,
        description: role.description,
        isSystem: true,
      },
    });
    roleMap.set(role.slug, record.id);

    for (const permKey of role.permissions) {
      const permId = permMap.get(permKey);
      if (!permId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: record.id,
            permissionId: permId,
          },
        },
        update: {},
        create: {
          roleId: record.id,
          permissionId: permId,
        },
      });
    }
  }

  console.log("[seed] Seeding subscription plans...");
  const planMap = new Map<string, string>();
  for (const plan of PLANS) {
    const record = await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        tagline: plan.tagline,
        description: plan.description,
        monthlyPriceCents: plan.monthlyPriceCents,
        yearlyPriceCents: plan.yearlyPriceCents,
        isCustomPricing: plan.isCustomPricing,
        isTrialPlan: plan.isTrialPlan,
        trialDurationDays: plan.trialDurationDays,
        maxEmployees: plan.maxEmployees,
        features: plan.features,
        isActive: plan.isActive,
        isHighlighted: plan.isHighlighted,
        sortOrder: plan.sortOrder,
      },
      create: plan,
    });
    planMap.set(record.slug, record.id);
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@globalhr.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe!2026";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  console.log("[seed] Seeding primary organization & Super Admin user...");
  const primaryOrg = await prisma.organization.upsert({
    where: { slug: "global-hr-hq" },
    update: { name: "Global HR HQ", status: OrganizationStatus.ACTIVE },
    create: {
      name: "Global HR HQ",
      slug: "global-hr-hq",
      industry: "HR Technology",
      size: "51-200",
      website: "https://globalhr.local",
      status: OrganizationStatus.ACTIVE,
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      roleId: roleMap.get(RoleSlug.SUPER_ADMIN)!,
      status: UserStatus.ACTIVE,
    },
    create: {
      email: adminEmail,
      name: "Global HR Administrator",
      passwordHash: adminPasswordHash,
      jobTitle: "Platform Super Admin",
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      roleId: roleMap.get(RoleSlug.SUPER_ADMIN)!,
    },
  });

  await prisma.organizationMember.upsert({
    where: {
      organizationId_userId: {
        organizationId: primaryOrg.id,
        userId: adminUser.id,
      },
    },
    update: { memberRole: RoleSlug.SUPER_ADMIN, isPrimary: true },
    create: {
      organizationId: primaryOrg.id,
      userId: adminUser.id,
      memberRole: RoleSlug.SUPER_ADMIN,
      isPrimary: true,
    },
  });

  // Seed representative enterprise subscription for HQ
  const enterprisePlanId = planMap.get("enterprise")!;
  const existingHqSub = await prisma.subscription.findFirst({
    where: { organizationId: primaryOrg.id },
  });
  if (!existingHqSub) {
    const periodEnd = new Date();
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    await prisma.subscription.create({
      data: {
        organizationId: primaryOrg.id,
        planId: enterprisePlanId,
        status: SubscriptionStatus.ACTIVE,
        billingInterval: BillingInterval.YEARLY,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
      },
    });
  }

  // Seed sample HR Manager trial org, Partner, Vendor, Support & Contact enquiry for rich verification
  const hrEmail = (process.env.SEED_HR_EMAIL || "hr.demo@acme-corp.local").toLowerCase();
  const hrHash = await bcrypt.hash(process.env.SEED_HR_PASSWORD || "DemoHR!2026", 12);
  const acmeOrg = await prisma.organization.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "Acme Corp",
      slug: "acme-corp",
      industry: "Manufacturing",
      size: "101-250",
      status: OrganizationStatus.TRIAL,
    },
  });

  const hrUser = await prisma.user.upsert({
    where: { email: hrEmail },
    update: {},
    create: {
      email: hrEmail,
      name: "Sarah Jenkins",
      passwordHash: hrHash,
      jobTitle: "HR Director",
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      roleId: roleMap.get(RoleSlug.HR_MANAGER)!,
    },
  });

  await prisma.organizationMember.upsert({
    where: {
      organizationId_userId: { organizationId: acmeOrg.id, userId: hrUser.id },
    },
    update: {},
    create: {
      organizationId: acmeOrg.id,
      userId: hrUser.id,
      memberRole: RoleSlug.HR_MANAGER,
      isPrimary: true,
    },
  });

  const trialPlanId = planMap.get("free-trial")!;
  const trialExpires = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  await prisma.trial.upsert({
    where: { contactEmail: hrEmail },
    update: {},
    create: {
      organizationId: acmeOrg.id,
      planId: trialPlanId,
      contactName: "Sarah Jenkins",
      contactEmail: hrEmail,
      companyName: "Acme Corp",
      sourceForm: "hero",
      status: TrialStatus.ACTIVE,
      startedAt: new Date(),
      expiresAt: trialExpires,
    },
  });

  const existingAcmeReg = await prisma.registration.findFirst({ where: { email: hrEmail } });
  if (!existingAcmeReg) {
    await prisma.registration.create({
      data: {
        type: RegistrationType.TRIAL,
        status: RegistrationStatus.APPROVED,
        name: "Sarah Jenkins",
        email: hrEmail,
        companyName: "Acme Corp",
        sourceForm: "hero",
        userId: hrUser.id,
        organizationId: acmeOrg.id,
      },
    });
  }

  // Partner demo account
  const partnerEmail = (process.env.SEED_PARTNER_EMAIL || "partner@horizonhr.local").toLowerCase();
  const partnerHash = await bcrypt.hash(process.env.SEED_PARTNER_PASSWORD || "Partner!2026", 12);
  const partnerUser = await prisma.user.upsert({
    where: { email: partnerEmail },
    update: {},
    create: {
      email: partnerEmail,
      name: "David Patel",
      passwordHash: partnerHash,
      jobTitle: "Managing Partner",
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      roleId: roleMap.get(RoleSlug.PARTNER)!,
    },
  });

  await prisma.partner.upsert({
    where: { userId: partnerUser.id },
    update: {},
    create: {
      userId: partnerUser.id,
      companyName: "Horizon HR Advisory",
      partnerCode: "GHR-HORIZON01",
      region: "EMEA",
      website: "https://horizonhr.example.com",
      status: ApplicationStatus.APPROVED,
    },
  });

  // Sample contact message
  const existingMsg = await prisma.contactMessage.findFirst({
    where: { email: "maria.chen@northstar.local" },
  });
  if (!existingMsg) {
    await prisma.contactMessage.create({
      data: {
        fullName: "Maria Chen",
        email: "maria.chen@northstar.local",
        company: "Northstar Logistics",
        subject: "Enterprise deployment quote for 650 employees",
        message:
          "We are evaluating Global HR for our regional operations and would like to schedule a product walkthrough and discuss Business vs Enterprise licensing.",
        status: ContactStatus.NEW,
      },
    });
  }

  // Initial audit entry
  const existingAudit = await prisma.auditLog.findFirst({
    where: { action: "SYSTEM_SEEDED" },
  });
  if (!existingAudit) {
    await prisma.auditLog.create({
      data: {
        actorId: adminUser.id,
        action: "SYSTEM_SEEDED",
        entityType: "System",
        entityId: primaryOrg.id,
        details: { version: "1.0.0", roles: ROLES.length, plans: PLANS.length },
      },
    });
  }

  console.log("[seed] Completed successfully.");
  console.log(`[seed] Super Admin: ${adminEmail} (password from SEED_ADMIN_PASSWORD)`);
}

main()
  .catch((err) => {
    console.error("[seed] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
