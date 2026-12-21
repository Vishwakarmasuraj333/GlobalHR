import { NextRequest, NextResponse } from "next/server";
import {
  BillingInterval,
  OrganizationStatus,
  SubscriptionStatus,
} from "@prisma/client";
import {
  isStripeWebhookConfigured,
  verifyStripeWebhookSignature,
} from "@/lib/billing/stripe";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/monitoring/logger";

export const dynamic = "force-dynamic";

interface StripeEventPayload {
  id: string;
  type: string;
  data?: {
    object?: {
      id?: string;
      customer?: string;
      subscription?: string;
      status?: string;
      cancel_at_period_end?: boolean;
      current_period_start?: number;
      current_period_end?: number;
      client_reference_id?: string;
      metadata?: Record<string, string | undefined>;
    };
  };
}

function mapStripeStatus(status?: string): SubscriptionStatus {
  switch (status) {
    case "active":
      return SubscriptionStatus.ACTIVE;
    case "trialing":
      return SubscriptionStatus.TRIALING;
    case "past_due":
    case "unpaid":
      return SubscriptionStatus.PAST_DUE;
    case "canceled":
      return SubscriptionStatus.CANCELLED;
    default:
      return SubscriptionStatus.EXPIRED;
  }
}

export async function POST(request: NextRequest) {
  if (!isStripeWebhookConfigured()) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  const verification = verifyStripeWebhookSignature(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  if (!verification.valid) {
    return NextResponse.json(
      { error: verification.error ?? "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let event: StripeEventPayload;
  try {
    event = JSON.parse(rawBody) as StripeEventPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!event.id || !event.type) {
    return NextResponse.json({ error: "Missing Stripe event id or type." }, { status: 400 });
  }

  // Idempotency check: skip events that were already processed successfully.
  const existing = await prisma.auditLog.findFirst({
    where: {
      action: "STRIPE_WEBHOOK_PROCESSED",
      entityType: "StripeEvent",
      entityId: event.id,
    },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ received: true, duplicate: true, eventId: event.id });
  }

  const obj = event.data?.object ?? {};

  try {
    await prisma.$transaction(async (tx) => {
      if (event.type === "checkout.session.completed") {
        const orgId = obj.metadata?.organizationId ?? obj.client_reference_id;
        const planId = obj.metadata?.planId;
        const interval =
          obj.metadata?.billingInterval === "YEARLY"
            ? BillingInterval.YEARLY
            : BillingInterval.MONTHLY;
        const externalSubId = obj.subscription ?? null;
        const externalCustomerId = obj.customer ?? null;

        if (orgId && planId) {
          const periodStart = new Date();
          const periodEnd = new Date(periodStart);
          periodEnd.setUTCDate(periodEnd.getUTCDate() + (interval === BillingInterval.YEARLY ? 365 : 30));

          if (externalSubId) {
            await tx.subscription.upsert({
              where: { externalSubId },
              update: {
                status: SubscriptionStatus.ACTIVE,
                billingInterval: interval,
                currentPeriodStart: periodStart,
                currentPeriodEnd: periodEnd,
                externalCustomerId,
              },
              create: {
                organizationId: orgId,
                planId,
                status: SubscriptionStatus.ACTIVE,
                billingInterval: interval,
                currentPeriodStart: periodStart,
                currentPeriodEnd: periodEnd,
                externalCustomerId,
                externalSubId,
              },
            });
          } else {
            await tx.subscription.create({
              data: {
                organizationId: orgId,
                planId,
                status: SubscriptionStatus.ACTIVE,
                billingInterval: interval,
                currentPeriodStart: periodStart,
                currentPeriodEnd: periodEnd,
                externalCustomerId,
              },
            });
          }

          await tx.organization.update({
            where: { id: orgId },
            data: { status: OrganizationStatus.ACTIVE },
          });
        }
      } else if (
        event.type === "customer.subscription.updated" ||
        event.type === "customer.subscription.deleted"
      ) {
        const externalSubId = obj.id;
        if (externalSubId) {
          const nextStatus =
            event.type === "customer.subscription.deleted"
              ? SubscriptionStatus.CANCELLED
              : mapStripeStatus(obj.status);

          await tx.subscription.updateMany({
            where: { externalSubId },
            data: {
              status: nextStatus,
              cancelAtPeriodEnd: Boolean(obj.cancel_at_period_end),
              ...(nextStatus === SubscriptionStatus.CANCELLED
                ? { cancelledAt: new Date() }
                : {}),
              ...(obj.current_period_start
                ? { currentPeriodStart: new Date(obj.current_period_start * 1000) }
                : {}),
              ...(obj.current_period_end
                ? { currentPeriodEnd: new Date(obj.current_period_end * 1000) }
                : {}),
            },
          });
        }
      } else if (event.type === "invoice.payment_failed") {
        const externalSubId = obj.subscription;
        if (externalSubId) {
          await tx.subscription.updateMany({
            where: { externalSubId },
            data: { status: SubscriptionStatus.PAST_DUE },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          action: "STRIPE_WEBHOOK_PROCESSED",
          entityType: "StripeEvent",
          entityId: event.id,
          details: { eventType: event.type },
        },
      });
    });

    return NextResponse.json({ received: true, eventId: event.id, eventType: event.type });
  } catch (error) {
    logger.error("STRIPE_WEBHOOK_PROCESSING_FAILED", {
      eventId: event.id,
      eventType: event.type,
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
