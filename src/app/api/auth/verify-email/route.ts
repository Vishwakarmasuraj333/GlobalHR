import { NextRequest, NextResponse } from "next/server";
import { UserStatus } from "@prisma/client";
import { verifyEmailSchema } from "@/lib/validations/schemas";
import { prisma } from "@/lib/db/prisma";
import { hashToken } from "@/lib/security/tokens";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`verify-email:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = verifyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verification token is invalid." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This verification link is invalid or has expired." },
        { status: 400 }
      );
    }

    const now = new Date();
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: {
          emailVerifiedAt: now,
          status:
            record.user.status === UserStatus.PENDING_VERIFICATION
              ? UserStatus.ACTIVE
              : record.user.status,
        },
      }),
      prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
    ]);

    await recordAuditLog({
      actorId: record.userId,
      action: "EMAIL_VERIFIED",
      entityType: "User",
      entityId: record.userId,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({
      success: true,
      message: "Email verified successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("[api/auth/verify-email] Error:", error);
    return NextResponse.json(
      { error: "Unable to verify email right now." },
      { status: 500 }
    );
  }
}
