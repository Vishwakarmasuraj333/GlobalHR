import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { slugify } from "@/lib/utils";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

const createOrgSchema = z.object({
  name: z.string().trim().min(2).max(180),
  industry: z.string().trim().max(100).optional(),
  size: z.string().trim().max(60).optional(),
  website: z.string().trim().max(255).optional(),
  status: z.enum(["TRIAL", "ACTIVE", "SUSPENDED", "CHURNED"]).default("ACTIVE"),
});

export async function GET() {
  const auth = await requireApiPermission("organizations.read");
  if (auth.error) return auth.error;

  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { members: true, employees: true, tickets: true } },
    },
  });
  return NextResponse.json({ organizations });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("organizations.write");
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = createOrgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid organization payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const cleanName = sanitizeText(parsed.data.name);
    const baseSlug = slugify(cleanName) || "org";
    const exists = await prisma.organization.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const org = await prisma.organization.create({
      data: {
        name: cleanName,
        slug,
        industry: parsed.data.industry ? sanitizeText(parsed.data.industry) : null,
        size: parsed.data.size ? sanitizeText(parsed.data.size) : null,
        website: parsed.data.website ? sanitizeText(parsed.data.website) : null,
        status: parsed.data.status,
      },
      include: { _count: { select: { members: true, employees: true } } },
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_ORGANIZATION_CREATED",
      entityType: "Organization",
      entityId: org.id,
      details: { name: org.name, slug: org.slug, status: org.status },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ organization: org }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Organization");
  }
}
