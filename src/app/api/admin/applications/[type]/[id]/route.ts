import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { adminUpdateStatusSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/audit.service";
import { getClientIp } from "@/lib/security/rate-limit";
import {
  handlePrismaError,
  invalidIdResponse,
  isValidUuid,
} from "@/lib/security/http";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;
  const normalized = type.toLowerCase();

  const permMap: Record<string, string> = {
    vendor: "vendors.write",
    support: "support.write",
    partner: "partners.write",
  };
  const perm = permMap[normalized];
  if (!perm) {
    return NextResponse.json({ error: "Unknown application type." }, { status: 400 });
  }

  const auth = await requireApiPermission(perm);
  if (auth.error) return auth.error;

  if (!isValidUuid(id)) {
    return invalidIdResponse(normalized);
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid status value.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    let updated;
    if (normalized === "vendor") {
      updated = await prisma.vendor.update({
        where: { id },
        data: { status: parsed.data.status },
      });
    } else if (normalized === "support") {
      updated = await prisma.supportAccount.update({
        where: { id },
        data: { status: parsed.data.status },
      });
    } else {
      updated = await prisma.partner.update({
        where: { id },
        data: { status: parsed.data.status },
      });
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      action: `ADMIN_${normalized.toUpperCase()}_STATUS_UPDATED`,
      entityType: normalized,
      entityId: id,
      details: { status: parsed.data.status },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ record: updated });
  } catch (error) {
    return handlePrismaError(error, normalized[0].toUpperCase() + normalized.slice(1));
  }
}
