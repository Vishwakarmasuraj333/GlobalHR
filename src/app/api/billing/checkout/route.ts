import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { BillingInterval } from "@prisma/client";
import { z } from "zod";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { createStripeCheckoutSession, isStripeConfigured } from "@/lib/billing/stripe";
import { prisma } from "@/lib/db/prisma";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

const checkoutSchema = z.object({
  planId: z.string().uuid(),
  billingInterval: z.enum(["MONTHLY", "YEARLY"]).default("MONTHLY"),
});

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout request.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const plan = await prisma.plan.findUnique({
    where: { id: parsed.data.planId },
  });
  if (!plan || !plan.isActive) {
    return NextResponse.json({ error: "Selected plan is not available." }, { status: 404 });
  }
  if (plan.isTrialPlan) {
    return NextResponse.json(
      { error: "Trial plans do not require checkout." },
      { status: 400 }
    );
  }
  if (plan.isCustomPricing) {
    return NextResponse.json(
      { error: "This plan uses custom quote pricing. Please submit an enquiry." },
      { status: 400 }
    );
  }

  const amountCents =
    parsed.data.billingInterval === BillingInterval.YEARLY
      ? plan.yearlyPriceCents
      : plan.monthlyPriceCents;

  if (!amountCents || amountCents <= 0) {
    return NextResponse.json(
      { error: "Selected billing interval has no published price." },
      { status: 400 }
    );
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Stripe billing is not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable live subscription checkout.",
        stripeConfigured: false,
      },
      { status: 503 }
    );
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin).replace(/\/$/, "");
  const idempotencyKey = `ghr-co-${ctx.organizationId}-${plan.id}-${parsed.data.billingInterval}-${crypto.randomUUID().slice(0, 8)}`;

  try {
    const session = await createStripeCheckoutSession({
      organizationId: ctx.organizationId,
      planId: plan.id,
      planName: `Global HR — ${plan.name}`,
      unitAmountCents: amountCents,
      currency: plan.currency,
      interval: parsed.data.billingInterval === BillingInterval.YEARLY ? "year" : "month",
      customerEmail: ctx.session.email,
      successUrl: `${appUrl}/admin?billing=success&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${appUrl}/pricing-plan?billing=cancelled`,
      idempotencyKey,
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "STRIPE_CHECKOUT_INITIATED",
      entityType: "Plan",
      entityId: plan.id,
      details: {
        organizationId: ctx.organizationId,
        checkoutSessionId: session.id,
        billingInterval: parsed.data.billingInterval,
        amountCents,
        currency: plan.currency,
      },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ checkoutSessionId: session.id, url: session.url });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to initiate Stripe checkout session.",
      },
      { status: 502 }
    );
  }
}
