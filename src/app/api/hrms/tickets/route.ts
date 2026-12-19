import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { ticketCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const isStaff = ctx.isAdmin || ctx.session.role === "SUPPORT";
  const tickets = await prisma.supportTicket.findMany({
    where: isStaff
      ? undefined
      : { organizationId: ctx.organizationId },
    orderBy: { createdAt: "desc" },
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

  return NextResponse.json({ tickets, isStaff });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const body = await request.json().catch(() => null);
  const parsed = ticketCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check ticket details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const ticket = await prisma.supportTicket.create({
      data: {
        organizationId: ctx.organizationId,
        createdById: ctx.session.sub,
        subject: sanitizeText(parsed.data.subject),
        description: sanitizeText(parsed.data.description),
        priority: parsed.data.priority,
      },
      include: {
        createdBy: { select: { name: true, email: true } },
        assignedTo: { select: { name: true, email: true } },
        replies: true,
      },
    });
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Support ticket");
  }
}
