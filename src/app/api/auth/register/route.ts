import { NextRequest, NextResponse } from "next/server";
import {
  partnerRegistrationSchema,
  registerSchema,
  supportRegistrationSchema,
  vendorRegistrationSchema,
} from "@/lib/validations/schemas";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { isHoneypotTriggered } from "@/lib/security/sanitize";
import { registerStandardAccount } from "@/services/registration.service";
import { ServiceError } from "@/services/trial.service";
import {
  buildSessionCookieOptions,
  signSessionToken,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    if (isHoneypotTriggered(body.website)) {
      return NextResponse.json(
        { success: true, message: "Registration submitted." },
        { status: 201 }
      );
    }

    const accountType = String(body.type ?? "STANDARD").toUpperCase();
    const userAgent = request.headers.get("user-agent");

    if (accountType === "VENDOR") {
      const parsed = vendorRegistrationSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }
      const res = await registerStandardAccount({
        type: "VENDOR",
        name: parsed.data.name,
        email: parsed.data.email,
        companyName: parsed.data.companyName,
        password: parsed.data.password,
        jobTitle: parsed.data.jobTitle,
        phone: parsed.data.phone,
        vendor: {
          category: parsed.data.category,
          description: parsed.data.description,
          website: parsed.data.businessWebsite || undefined,
        },
        ipAddress: ip,
        userAgent,
      });
      const token = await signSessionToken({
        sub: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.roleSlug,
        organizationId: res.organization.id,
      });
      const response = NextResponse.json(
        {
          success: true,
          message: "Vendor application submitted! Your account is pending administrator approval.",
          redirectTo: "/dashboard",
        },
        { status: 201 }
      );
      response.cookies.set({ ...buildSessionCookieOptions(), value: token });
      return response;
    }

    if (accountType === "SUPPORT") {
      const parsed = supportRegistrationSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }
      const res = await registerStandardAccount({
        type: "SUPPORT",
        name: parsed.data.name,
        email: parsed.data.email,
        companyName: parsed.data.companyName,
        password: parsed.data.password,
        jobTitle: parsed.data.jobTitle,
        phone: parsed.data.phone,
        support: {
          specialty: parsed.data.specialty,
          experience: parsed.data.experience,
        },
        ipAddress: ip,
        userAgent,
      });
      const token = await signSessionToken({
        sub: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.roleSlug,
        organizationId: res.organization.id,
      });
      const response = NextResponse.json(
        {
          success: true,
          message: "Support specialist registration submitted for review.",
          redirectTo: "/dashboard",
        },
        { status: 201 }
      );
      response.cookies.set({ ...buildSessionCookieOptions(), value: token });
      return response;
    }

    if (accountType === "PARTNER") {
      const parsed = partnerRegistrationSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }
      const res = await registerStandardAccount({
        type: "PARTNER",
        name: parsed.data.name,
        email: parsed.data.email,
        companyName: parsed.data.companyName,
        password: parsed.data.password,
        jobTitle: parsed.data.jobTitle,
        phone: parsed.data.phone,
        partner: {
          region: parsed.data.region,
          website: parsed.data.businessWebsite || undefined,
          notes: parsed.data.notes,
        },
        ipAddress: ip,
        userAgent,
      });
      const token = await signSessionToken({
        sub: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.roleSlug,
        organizationId: res.organization.id,
      });
      const response = NextResponse.json(
        {
          success: true,
          message: `Partner application received! Your partner code is ${res.partnerCode}.`,
          redirectTo: "/partner",
        },
        { status: 201 }
      );
      response.cookies.set({ ...buildSessionCookieOptions(), value: token });
      return response;
    }

    // Default: STANDARD organization signup
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const res = await registerStandardAccount({
      type: "STANDARD",
      name: parsed.data.name,
      email: parsed.data.email,
      companyName: parsed.data.companyName,
      password: parsed.data.password,
      jobTitle: parsed.data.jobTitle,
      phone: parsed.data.phone,
      ipAddress: ip,
      userAgent,
    });

    const token = await signSessionToken({
      sub: res.user.id,
      email: res.user.email,
      name: res.user.name,
      role: res.roleSlug,
      organizationId: res.organization.id,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: res.trial
          ? `Account created! Your ${res.trial.durationDays}-day free trial workspace is active.`
          : "Account created successfully.",
        redirectTo: "/dashboard",
        trial: res.trial
          ? {
              id: res.trial.id,
              startedAt: res.trial.startedAt.toISOString(),
              expiresAt: res.trial.expiresAt.toISOString(),
              durationDays: res.trial.durationDays,
            }
          : null,
      },
      { status: 201 }
    );
    response.cookies.set({ ...buildSessionCookieOptions(), value: token });
    return response;
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    console.error("[api/auth/register] Error:", error);
    return NextResponse.json(
      { error: "Registration could not be completed right now." },
      { status: 500 }
    );
  }
}
