import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

const updateOrgSchema = z.object({
  name: z.string().trim().min(2).max(180).optional(),
  industry: z.string().trim().max(100).nullable().optional(),
  size: z.string().trim().max(60).nullable().optional(),
  website: z.string().trim().max(255).nullable().optional(),
  status: z.enum(["TRIAL", "ACTIVE", "SUSPENDED", "CHURNED"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("organizations.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("organization");

  const body = await request.json().catch(() => null);
  const parsed = updateOrgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid organization update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const org = await prisma.organization.update({
      where: { id },
      data: {
        ...(parsed.data.name ? { name: sanitizeText(parsed.data.name) } : {}),
        ...(parsed.data.industry !== undefined
          ? { industry: parsed.data.industry ? sanitizeText(parsed.data.industry) : null }
          : {}),
        ...(parsed.data.size !== undefined
          ? { size: parsed.data.size ? sanitizeText(parsed.data.size) : null }
          : {}),
        ...(parsed.data.website !== undefined
          ? { website: parsed.data.website ? sanitizeText(parsed.data.website) : null }
          : {}),
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
      },
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_ORGANIZATION_UPDATED",
      entityType: "Organization",
      entityId: id,
      details: parsed.data,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ organization: org });
  } catch (error) {
    return handlePrismaError(error, "Organization");
  }
}
