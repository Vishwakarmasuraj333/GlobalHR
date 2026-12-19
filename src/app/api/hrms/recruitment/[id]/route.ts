import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { candidateUpdateSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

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
  if (!isValidUuid(id)) return invalidIdResponse("candidate");

  const body = await request.json().catch(() => null);
  const parsed = candidateUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid candidate stage payload." }, { status: 400 });
  }

  const existing = await prisma.candidate.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
  }

  try {
    const candidate = await prisma.candidate.update({
      where: { id },
      data: {
        stage: parsed.data.stage,
        ...(parsed.data.notes !== undefined
          ? { notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null }
          : {}),
      },
      include: { vacancy: { select: { id: true, title: true } }, interviews: true },
    });
    return NextResponse.json({ candidate });
  } catch (error) {
    return handlePrismaError(error, "Candidate");
  }
}
