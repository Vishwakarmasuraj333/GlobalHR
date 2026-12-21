import { NextRequest, NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/validations/schemas";
import { prisma } from "@/lib/db/prisma";
import { normalizeEmail } from "@/lib/security/sanitize";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email/mailer";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`forgot:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many password reset requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const rawToken = generateOpaqueToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
      });

      await sendPasswordResetEmail({
        name: user.name,
        email: user.email,
        resetToken: rawToken,
      });

      await recordAuditLog({
        actorId: user.id,
        action: "PASSWORD_RESET_REQUESTED",
        entityType: "User",
        entityId: user.id,
        ipAddress: ip,
      });
    }

    // Always return generic message to prevent email enumeration
    return NextResponse.json({
      success: true,
      message:
        "If an account exists with that email address, we have sent password reset instructions.",
    });
  } catch (error) {
    console.error("[api/auth/forgot-password] Error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset right now." },
      { status: 500 }
    );
  }
}
