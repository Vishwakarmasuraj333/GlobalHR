import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { adminUpdateTrialSchema } from "@/lib/validations/schemas";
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
  const auth = await requireApiPermission("trials.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return invalidIdResponse("trial");
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateTrialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid trial update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.trial.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Trial not found." }, { status: 404 });
    }

    const newExpiry = parsed.data.extendDays
      ? new Date(
          Math.max(existing.expiresAt.getTime(), Date.now()) +
            parsed.data.extendDays * 86400000
        )
      : existing.expiresAt;

    const updated = await prisma.trial.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        ...(parsed.data.extendDays ? { expiresAt: newExpiry, status: "ACTIVE" } : {}),
        ...(parsed.data.status === "CONVERTED" ? { convertedAt: new Date() } : {}),
      },
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_TRIAL_UPDATED",
      entityType: "Trial",
      entityId: id,
      details: { ...parsed.data, expiresAt: updated.expiresAt.toISOString() },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ trial: updated });
  } catch (error) {
    return handlePrismaError(error, "Trial");
  }
}
