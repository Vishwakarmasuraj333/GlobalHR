import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      tagline: true,
      description: true,
      monthlyPriceCents: true,
      yearlyPriceCents: true,
      currency: true,
      isCustomPricing: true,
      isTrialPlan: true,
      trialDurationDays: true,
      maxEmployees: true,
      features: true,
      isHighlighted: true,
    },
  });

  return NextResponse.json({ plans });
}
