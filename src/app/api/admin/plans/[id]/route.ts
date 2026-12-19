import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { adminUpdatePlanSchema } from "@/lib/validations/schemas";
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
  const auth = await requireApiPermission("plans.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return invalidIdResponse("plan");
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdatePlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid plan update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.plan.update({
      where: { id },
      data: parsed.data,
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_PLAN_UPDATED",
      entityType: "Plan",
      entityId: id,
      details: parsed.data,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ plan: updated });
  } catch (error) {
    return handlePrismaError(error, "Plan");
  }
}
