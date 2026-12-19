import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ContactStatus, SubscriptionStatus, TicketStatus, TrialStatus } from "@prisma/client";
import { getServerSession } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { isObjectStorageConfigured } from "@/lib/security/upload";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import {
  AdminConsoleClient,
  type AdminConsoleData,
} from "@/components/admin/AdminConsoleClient";

export const dynamic = "force-dynamic";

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
    vendors,
    supportAccounts,
    partners,
    contacts,
    auditLogs,
    activeSubscriptions,
    totalEmployees,
    openTickets,
  ] = await Promise.all([
    prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.organization.findMany({
      include: { _count: { select: { members: true, employees: true, tickets: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.trial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.plan.findMany({ orderBy: { sortOrder: "asc" } }),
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
    prisma.auditLog.findMany({
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.subscription.count({ where: { status: SubscriptionStatus.ACTIVE } }),
    prisma.employee.count(),
    prisma.supportTicket.count({
      where: { status: { in: [TicketStatus.OPEN, TicketStatus.PENDING] } },
    }),
  ]);

  const data: AdminConsoleData = {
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
      activeSubscriptions,
      totalVendors: vendors.length,
      totalSupport: supportAccounts.length,
      totalPartners: partners.length,
      newContacts: contacts.filter((c) => c.status === ContactStatus.NEW).length,
    },
    systemStatus: {
      database: true,
      authSecret: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32),
      email: Boolean(process.env.RESEND_API_KEY),
      stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
      storage: isObjectStorageConfigured(),
      redis: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
      environment: process.env.NODE_ENV ?? "development",
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      status: u.status,
      roleSlug: u.role.slug,
      roleName: u.role.name,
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
    auditLogs: auditLogs.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId,
      actorEmail: a.actor?.email ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
    currentRole: session.role,
  };

  return (
    <div className="min-h-screen bg-brand-surface flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Global HR Home">
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR"
                width={120}
                height={48}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
            <span className="rounded-full bg-brand-dark px-2.5 py-0.5 text-[11px] font-bold text-white">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/hrms"
              className="hidden sm:inline-flex rounded-full bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover"
            >
              Enterprise HRMS
            </Link>
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
            >
              My Workspace
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live PostgreSQL metrics, RBAC user controls, trial management, partner approvals, and security audit logs.
          </p>
        </div>

        <AdminConsoleClient data={data} />
      </main>
    </div>
  );
}
