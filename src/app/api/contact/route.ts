import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations/schemas";
import { checkDistributedRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  isHoneypotTriggered,
  normalizeEmail,
  sanitizeText,
} from "@/lib/security/sanitize";
import { prisma } from "@/lib/db/prisma";
import { sendContactNotification } from "@/lib/email/mailer";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkDistributedRateLimit(`contact:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many messages submitted. Please wait before trying again." },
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

    if (isHoneypotTriggered((body as Record<string, unknown>).website)) {
      return NextResponse.json(
        { success: true, message: "Thank you for contacting Global HR." },
        { status: 201 }
      );
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check the required fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const cleanPhone = parsed.data.phone ? sanitizeText(parsed.data.phone) : null;
    const cleanWebsite = parsed.data.companyWebsite
      ? sanitizeText(parsed.data.companyWebsite)
      : null;
    const cleanMessage = sanitizeText(parsed.data.message);
    const metaLines: string[] = [];
    if (cleanPhone) metaLines.push(`Contact Number: ${cleanPhone}`);
    if (cleanWebsite) metaLines.push(`Website: ${cleanWebsite}`);
    const enrichedMessage =
      metaLines.length > 0
        ? `${metaLines.join("\n")}\n\n${cleanMessage}`
        : cleanMessage;

    const record = await prisma.contactMessage.create({
      data: {
        fullName: sanitizeText(parsed.data.fullName),
        email: normalizeEmail(parsed.data.email),
        company: parsed.data.company ? sanitizeText(parsed.data.company) : null,
        subject: sanitizeText(parsed.data.subject),
        message: enrichedMessage,
        ipAddress: ip,
      },
    });

    await sendContactNotification({
      fullName: record.fullName,
      email: record.email,
      company: record.company,
      subject: record.subject,
      message: record.message,
    });

    await recordAuditLog({
      action: "CONTACT_SUBMITTED",
      entityType: "ContactMessage",
      entityId: record.id,
      details: {
        email: record.email,
        subject: record.subject,
        phone: cleanPhone,
        companyWebsite: cleanWebsite,
      },
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out. Our team will respond shortly.",
        data: { id: record.id },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/contact] Error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
