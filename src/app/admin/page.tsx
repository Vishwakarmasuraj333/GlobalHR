import { redirect } from "next/navigation";
import {
  ContactStatus,
  SubscriptionStatus,
  TicketStatus,
  TrialStatus,
} from "@prisma/client";
import { getServerSession } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { isObjectStorageConfigured } from "@/lib/security/upload";
import {
  AdminConsoleClient,
  type AdminConsoleData,
} from "@/components/admin/AdminConsoleClient";

export const dynamic = "force-dynamic";

function buildLast6MonthsBuckets(dates: Date[]): Array<{ label: string; count: number }> {
  const now = new Date();
  const months: Array<{ key: string; label: string; count: number }> = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
    months.push({ key, label, count: 0 });
  }
  const indexMap = new Map(months.map((m, i) => [m.key, i]));
  for (const dt of dates) {
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
    const idx = indexMap.get(key);
    if (idx !== undefined) months[idx].count += 1;
  }
  return months.map(({ label, count }) => ({ label, count }));
}

const SECURITY_ACTION_PREFIXES = [
  "LOGIN",
  "LOGOUT",
  "PASSWORD",
  "EMAIL_VERIF",
  "USER_ROLE",
  "ADMIN_USER",
  "ADMIN_ORG",
  "RATE_LIMIT",
  "RBAC",
  "PERMISSION",
];

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (!isAdminRole(session.role)) {
    redirect("/dashboard?error=forbidden");
  }

  const [
    users,
    organizations,
    trials,
    plans,
    subscriptions,
    vendors,
    supportAccounts,
    partners,
    contacts,
    roles,
    permissions,
    auditLogs,
    notifications,
    totalEmployees,
    openTickets,
  ] = await Promise.all([
    prisma.user.findMany({
      include: {
        role: true,
        memberships: {
          include: { organization: { select: { name: true } } },
          orderBy: { isPrimary: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.organization.findMany({
      include: {
        _count: { select: { members: true, employees: true, tickets: true } },
        subscriptions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { plan: { select: { name: true, isCustomPricing: true } } },
        },
        members: {
          where: { memberRole: { in: ["ADMIN", "SUPER_ADMIN", "HR_MANAGER"] } },
          include: { user: { select: { name: true, email: true } } },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.trial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.plan.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { subscriptions: true, trials: true } } },
    }),
    prisma.subscription.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        organization: { select: { name: true, slug: true } },
        plan: {
          select: {
            name: true,
            monthlyPriceCents: true,
            yearlyPriceCents: true,
            currency: true,
            isCustomPricing: true,
            isTrialPlan: true,
          },
        },
      },
    }),
    prisma.vendor.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.supportAccount.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.partner.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.role.findMany({
      orderBy: { slug: "asc" },
      include: {
        _count: { select: { users: true } },
        permissions: { include: { permission: { select: { key: true } } } },
      },
    }),
    prisma.permission.findMany({ orderBy: [{ module: "asc" }, { key: "asc" }] }),
    prisma.auditLog.findMany({
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.notification.findMany({
      where: { userId: session.sub },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.employee.count(),
    prisma.supportTicket.count({
      where: { status: { in: [TicketStatus.OPEN, TicketStatus.PENDING] } },
    }),
  ]);

  const paidActiveSubscriptions = subscriptions.filter(
    (s) => s.status === SubscriptionStatus.ACTIVE && !s.plan.isTrialPlan
  ).length;

  const securityEvents = auditLogs.filter((a) =>
    SECURITY_ACTION_PREFIXES.some((prefix) => a.action.toUpperCase().includes(prefix))
  );

  const pendingApprovals =
    vendors.filter((v) => v.status === "PENDING").length +
    supportAccounts.filter((s) => s.status === "PENDING").length +
    partners.filter((p) => p.status === "PENDING").length;

  const data: AdminConsoleData = {
    currentUser: {
      id: session.sub,
      name: session.name,
      email: session.email,
      role: session.role,
      roleLabel: session.role.replace(/_/g, " "),
    },
    metrics: {
      totalUsers: users.length,
      totalOrganizations: organizations.length,
      activeOrganizations: organizations.filter((o) => o.status === "ACTIVE").length,
      pendingOrganizations: organizations.filter((o) => o.status === "TRIAL").length,
      totalEmployees,
      openTickets,
      totalTrials: trials.length,
      activeTrials: trials.filter((t) => t.status === TrialStatus.ACTIVE).length,
      expiredTrials: trials.filter((t) => t.status === TrialStatus.EXPIRED).length,
      activeSubscriptions: subscriptions.filter((s) => s.status === SubscriptionStatus.ACTIVE).length,
      paidSubscriptions: paidActiveSubscriptions,
      totalVendors: vendors.length,
      totalSupport: supportAccounts.length,
      totalPartners: partners.length,
      pendingApprovals,
      newContacts: contacts.filter((c) => c.status === ContactStatus.NEW).length,
      securityEventsCount: securityEvents.length,
    },
    charts: {
      userRegistrations: buildLast6MonthsBuckets(users.map((u) => u.createdAt)),
      organizationGrowth: buildLast6MonthsBuckets(organizations.map((o) => o.createdAt)),
      subscriptionBreakdown: [
        {
          label: "Active",
          count: subscriptions.filter((s) => s.status === SubscriptionStatus.ACTIVE).length,
          color: "#0D9488",
        },
        {
          label: "Trialing",
          count: subscriptions.filter((s) => s.status === SubscriptionStatus.TRIALING).length,
          color: "#2563EB",
        },
        {
          label: "Past Due",
          count: subscriptions.filter((s) => s.status === SubscriptionStatus.PAST_DUE).length,
          color: "#D97706",
        },
        {
          label: "Cancelled",
          count: subscriptions.filter((s) => s.status === SubscriptionStatus.CANCELLED).length,
          color: "#DC2626",
        },
        {
          label: "Expired",
          count: subscriptions.filter((s) => s.status === SubscriptionStatus.EXPIRED).length,
          color: "#64748B",
        },
      ],
    },
    systemStatus: {
      database: true,
      authSecret: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32),
      email: Boolean(process.env.RESEND_API_KEY),
      stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
      storage: isObjectStorageConfigured(),
      redis: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
      environment: process.env.NODE_ENV ?? "development",
      sessionTtlHours: process.env.SESSION_TTL_HOURS ?? "24",
      trialDurationDays: process.env.TRIAL_DURATION_DAYS ?? "14",
      appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Global HR UK",
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      jobTitle: u.jobTitle,
      phone: u.phone,
      status: u.status,
      roleSlug: u.role.slug,
      roleName: u.role.name,
      organizationName: u.memberships[0]?.organization.name ?? null,
      emailVerified: Boolean(u.emailVerifiedAt),
      createdAt: u.createdAt.toISOString(),
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    })),
    organizations: organizations.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.slug,
      industry: o.industry,
      size: o.size,
      website: o.website,
      status: o.status,
      membersCount: o._count.members,
      employeesCount: o._count.employees,
      ticketsCount: o._count.tickets,
      activePlanName: o.subscriptions[0]?.plan.name ?? null,
      admins: o.members.map((m) => ({ name: m.user.name, email: m.user.email })),
      createdAt: o.createdAt.toISOString(),
    })),
    trials: trials.map((t) => ({
      id: t.id,
      contactName: t.contactName,
      contactEmail: t.contactEmail,
      companyName: t.companyName,
      sourceForm: t.sourceForm,
      status: t.status,
      startedAt: t.startedAt.toISOString(),
      expiresAt: t.expiresAt.toISOString(),
    })),
    plans: plans.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      monthlyPriceCents: p.monthlyPriceCents,
      yearlyPriceCents: p.yearlyPriceCents,
      currency: p.currency,
      isCustomPricing: p.isCustomPricing,
      isTrialPlan: p.isTrialPlan,
      trialDurationDays: p.trialDurationDays,
      isActive: p.isActive,
      subscriptionsCount: p._count.subscriptions,
      trialsCount: p._count.trials,
    })),
    subscriptions: subscriptions.map((s) => ({
      id: s.id,
      organizationName: s.organization.name,
      planName: s.plan.name,
      isTrialPlan: s.plan.isTrialPlan,
      isCustomPricing: s.plan.isCustomPricing,
      amountCents:
        s.billingInterval === "YEARLY"
          ? s.plan.yearlyPriceCents
          : s.plan.monthlyPriceCents,
      currency: s.plan.currency,
      status: s.status,
      billingInterval: s.billingInterval,
      currentPeriodEnd: s.currentPeriodEnd.toISOString(),
      externalSubId: s.externalSubId,
      createdAt: s.createdAt.toISOString(),
    })),
    vendors: vendors.map((v) => ({
      id: v.id,
      companyName: v.companyName,
      category: v.category,
      status: v.status,
      userEmail: v.user.email,
      createdAt: v.createdAt.toISOString(),
    })),
    supportAccounts: supportAccounts.map((s) => ({
      id: s.id,
      companyName: s.companyName,
      specialty: s.specialty,
      status: s.status,
      userEmail: s.user.email,
      createdAt: s.createdAt.toISOString(),
    })),
    partners: partners.map((p) => ({
      id: p.id,
      companyName: p.companyName,
      partnerCode: p.partnerCode,
      region: p.region,
      status: p.status,
      userEmail: p.user.email,
      createdAt: p.createdAt.toISOString(),
    })),
    contacts: contacts.map((c) => ({
      id: c.id,
      fullName: c.fullName,
      email: c.email,
      company: c.company,
      subject: c.subject,
      message: c.message,
      status: c.status,
      createdAt: c.createdAt.toISOString(),
    })),
    roles: roles.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      usersCount: r._count.users,
      permissionKeys: r.permissions.map((rp) => rp.permission.key),
    })),
    permissions: permissions.map((p) => ({
      id: p.id,
      key: p.key,
      name: p.name,
      module: p.module,
    })),
    auditLogs: auditLogs.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId,
      actorEmail: a.actor?.email ?? null,
      ipAddress: a.ipAddress,
      createdAt: a.createdAt.toISOString(),
    })),
    securityEvents: securityEvents.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId,
      actorEmail: a.actor?.email ?? null,
      ipAddress: a.ipAddress,
      createdAt: a.createdAt.toISOString(),
    })),
    notifications: notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      category: n.category,
      isRead: n.isRead,
      linkHref: n.linkHref,
      createdAt: n.createdAt.toISOString(),
    })),
    currentRole: session.role,
  };

  return <AdminConsoleClient data={data} />;
}
