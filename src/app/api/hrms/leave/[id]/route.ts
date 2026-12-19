import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { leaveReviewSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("leave application");

  const body = await request.json().catch(() => null);
  const parsed = leaveReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review payload." }, { status: 400 });
  }

  const existing = await prisma.leaveApplication.findFirst({
    where: { id, organizationId: ctx.organizationId },
    include: { employee: { select: { userId: true, firstName: true, lastName: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Leave application not found." }, { status: 404 });
  }

  try {
    const application = await prisma.leaveApplication.update({
      where: { id },
      data: {
        status: parsed.data.status,
        reviewNote: parsed.data.reviewNote ? sanitizeText(parsed.data.reviewNote) : null,
        reviewedAt: new Date(),
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        leaveType: { select: { id: true, name: true, isPaid: true, annualDays: true } },
      },
    });

    if (existing.employee.userId) {
      await prisma.notification.create({
        data: {
          organizationId: ctx.organizationId,
          userId: existing.employee.userId,
          title: `Leave Request ${parsed.data.status}`,
          message: `Your leave request (${existing.days} days) has been marked ${parsed.data.status}.`,
          category: "LEAVE",
          linkHref: "/hrms/leave",
        },
      });
    }

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: `LEAVE_${parsed.data.status}`,
      entityType: "LeaveApplication",
      entityId: id,
      details: { organizationId: ctx.organizationId },
    });

    return NextResponse.json({ application });
  } catch (error) {
    return handlePrismaError(error, "Leave application");
  }
}
