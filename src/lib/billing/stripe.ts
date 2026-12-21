import crypto from "node:crypto";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith("sk_"));
}

export function isStripeWebhookConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_WEBHOOK_SECRET && process.env.STRIPE_WEBHOOK_SECRET.startsWith("whsec_")
  );
}

export interface StripeWebhookVerifyResult {
  valid: boolean;
  error?: string;
}

/**
 * Verifies Stripe-Signature HMAC-SHA256 header (`t=timestamp,v1=hex`) using
 * constant-time comparison and a replay-window tolerance (default 300s).
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
  toleranceSeconds = 300
): StripeWebhookVerifyResult {
  if (!signatureHeader || !webhookSecret) {
    return { valid: false, error: "Missing Stripe signature header or webhook secret." };
  }

  const parts = signatureHeader.split(",").map((p) => p.trim());
  const timestampPart = parts.find((p) => p.startsWith("t="));
  const v1Signatures = parts
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3))
    .filter(Boolean);

  if (!timestampPart || v1Signatures.length === 0) {
    return { valid: false, error: "Malformed Stripe-Signature header." };
  }

  const timestamp = Number.parseInt(timestampPart.slice(2), 10);
  if (!Number.isFinite(timestamp)) {
    return { valid: false, error: "Invalid Stripe signature timestamp." };
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { valid: false, error: "Stripe webhook timestamp outside allowed tolerance." };
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedHex = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "utf8");

  const matched = v1Signatures.some((sig) => {
    const candidateBuf = Buffer.from(sig, "utf8");
    if (candidateBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, candidateBuf);
  });

  if (!matched) {
    return { valid: false, error: "Stripe webhook signature mismatch." };
  }

  return { valid: true };
}

export interface CreateCheckoutSessionParams {
  organizationId: string;
  planId: string;
  planName: string;
  unitAmountCents: number;
  currency: string;
  interval: "month" | "year";
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
  idempotencyKey?: string;
}

export interface CreateCheckoutSessionResult {
  id: string;
  url: string;
}

/**
 * Calls the official Stripe REST API to create a subscription Checkout Session.
 * Never simulates payment success when credentials are missing or API calls fail.
 */
export async function createStripeCheckoutSession(
  params: CreateCheckoutSessionParams
): Promise<CreateCheckoutSessionResult> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_")) {
    throw new Error("STRIPE_NOT_CONFIGURED");
  }

  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("customer_email", params.customerEmail);
  form.set("success_url", params.successUrl);
  form.set("cancel_url", params.cancelUrl);
  form.set("client_reference_id", params.organizationId);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", params.currency.toLowerCase());
  form.set("line_items[0][price_data][unit_amount]", String(params.unitAmountCents));
  form.set("line_items[0][price_data][recurring][interval]", params.interval);
  form.set("line_items[0][price_data][product_data][name]", params.planName);
  form.set("metadata[organizationId]", params.organizationId);
  form.set("metadata[planId]", params.planId);
  form.set("metadata[billingInterval]", params.interval === "year" ? "YEARLY" : "MONTHLY");
  form.set("subscription_data[metadata][organizationId]", params.organizationId);
  form.set("subscription_data[metadata][planId]", params.planId);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (params.idempotencyKey) {
    headers["Idempotency-Key"] = params.idempotencyKey;
  }

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers,
    body: form.toString(),
    cache: "no-store",
  });

  const data = (await response.json().catch(() => ({}))) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!response.ok || !data.id || !data.url) {
    throw new Error(data.error?.message ?? `Stripe API returned HTTP ${response.status}`);
  }

  return { id: data.id, url: data.url };
}
