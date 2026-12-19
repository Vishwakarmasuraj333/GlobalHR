import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { ticketUpdateSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("ticket");

  const isStaff = ctx.isAdmin || ctx.session.role === "SUPPORT";
  const existing = await prisma.supportTicket.findFirst({
    where: isStaff ? { id } : { id, organizationId: ctx.organizationId },
    select: { id: true, createdById: true, organizationId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ticketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ticket update." }, { status: 400 });
  }

  try {
    if (parsed.data.replyMessage) {
      await prisma.ticketReply.create({
        data: {
          ticketId: id,
          authorId: ctx.session.sub,
          message: sanitizeText(parsed.data.replyMessage),
          isInternal: isStaff ? Boolean(parsed.data.isInternal) : false,
        },
      });
    }

    const ticket = await prisma.supportTicket.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.priority && isStaff ? { priority: parsed.data.priority } : {}),
      },
      include: {
        createdBy: { select: { name: true, email: true } },
        assignedTo: { select: { name: true, email: true } },
        replies: {
          where: isStaff ? undefined : { isInternal: false },
          orderBy: { createdAt: "asc" },
          include: { author: { select: { name: true, email: true } } },
        },
      },
    });

    return NextResponse.json({ ticket });
  } catch (error) {
    return handlePrismaError(error, "Support ticket");
  }
}
