import { NextResponse } from "next/server";
import { TrialStatus, SubscriptionStatus, ContactStatus } from "@prisma/client";
import { requireApiAdmin } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const [
    totalUsers,
    totalOrganizations,
    totalTrials,
    activeTrials,
    expiredTrials,
    activeSubscriptions,
    totalVendors,
    totalSupport,
    totalPartners,
    newContacts,
    recentRegistrations,
    recentContacts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.organization.count(),
    prisma.trial.count(),
    prisma.trial.count({ where: { status: TrialStatus.ACTIVE } }),
    prisma.trial.count({ where: { status: TrialStatus.EXPIRED } }),
    prisma.subscription.count({ where: { status: SubscriptionStatus.ACTIVE } }),
    prisma.vendor.count(),
    prisma.supportAccount.count(),
    prisma.partner.count(),
    prisma.contactMessage.count({ where: { status: ContactStatus.NEW } }),
    prisma.registration.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return NextResponse.json({
    metrics: {
      totalUsers,
      totalOrganizations,
      totalTrials,
      activeTrials,
      expiredTrials,
      activeSubscriptions,
      totalVendors,
      totalSupport,
      totalPartners,
      newContacts,
    },
    recentRegistrations,
    recentContacts,
  });
}
