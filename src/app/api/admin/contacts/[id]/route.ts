import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { adminUpdateContactSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/audit.service";
import { getClientIp } from "@/lib/security/rate-limit";
import {
  handlePrismaError,
  invalidIdResponse,
  isValidUuid,
} from "@/lib/security/http";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("contacts.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return invalidIdResponse("contact message");
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid contact update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.contactMessage.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.adminNote !== undefined ? { adminNote: parsed.data.adminNote } : {}),
      },
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_CONTACT_UPDATED",
      entityType: "ContactMessage",
      entityId: id,
      details: parsed.data,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ contact: updated });
  } catch (error) {
    return handlePrismaError(error, "Contact message");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("contacts.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return invalidIdResponse("contact message");
  }

  try {
    await prisma.contactMessage.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_CONTACT_DELETED",
      entityType: "ContactMessage",
      entityId: id,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    return handlePrismaError(error, "Contact message");
  }
}
