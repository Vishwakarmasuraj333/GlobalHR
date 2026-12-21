import { NextRequest, NextResponse } from "next/server";
import { trialRegistrationSchema } from "@/lib/validations/schemas";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { isHoneypotTriggered } from "@/lib/security/sanitize";
import { createFreeTrialRegistration, ServiceError } from "@/services/trial.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`trial:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: "Too many trial requests from your network. Please try again later.",
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    // Honeypot check — silently accept to confuse bots without persisting junk
    if (isHoneypotTriggered((body as Record<string, unknown>).website)) {
      return NextResponse.json(
        {
          success: true,
          message: "Your free trial request has been received.",
        },
        { status: 201 }
      );
    }

    const parsed = trialRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await createFreeTrialRegistration({
      name: parsed.data.name,
      email: parsed.data.email,
      companyName: parsed.data.companyName,
      sourceForm: parsed.data.sourceForm,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json(
      {
        success: true,
        message: `Your ${result.trialDurationDays}-day free trial for ${parsed.data.companyName} is active! Check your email for setup instructions.`,
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    console.error("[api/trials] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to process your trial registration right now. Please try again." },
      { status: 500 }
    );
  }
}
