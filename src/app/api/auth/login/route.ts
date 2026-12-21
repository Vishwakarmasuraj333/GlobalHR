import { NextRequest, NextResponse } from "next/server";
import { UserStatus } from "@prisma/client";
import { loginSchema } from "@/lib/validations/schemas";
import { prisma } from "@/lib/db/prisma";
import { verifyPassword } from "@/lib/security/password";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { normalizeEmail } from "@/lib/security/sanitize";
import {
  buildSessionCookieOptions,
  signSessionToken,
} from "@/lib/auth/session";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a few minutes and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please enter a valid email address and password.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
        memberships: {
          orderBy: { isPrimary: "desc" },
          take: 1,
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      await recordAuditLog({
        actorId: user.id,
        action: "LOGIN_FAILED",
        entityType: "User",
        entityId: user.id,
        ipAddress: ip,
        userAgent: request.headers.get("user-agent"),
      });
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    if (user.status === UserStatus.DEACTIVATED || user.status === UserStatus.SUSPENDED) {
      return NextResponse.json(
        { error: "This account has been suspended or deactivated. Please contact support." },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const organizationId = user.memberships[0]?.organizationId ?? null;
    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role.slug,
      organizationId,
    });

    await recordAuditLog({
      actorId: user.id,
      action: "LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.slug,
        roleName: user.role.name,
        organizationId,
      },
      redirectTo:
        user.role.slug === "SUPER_ADMIN" || user.role.slug === "ADMIN"
          ? "/admin"
          : user.role.slug === "PARTNER"
            ? "/partner"
            : "/dashboard",
    });

    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });

    return response;
  } catch (error) {
    console.error("[api/auth/login] Error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
