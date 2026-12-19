import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { adminUpdateUserSchema } from "@/lib/validations/schemas";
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
  const auth = await requireApiPermission("users.write");
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return invalidIdResponse("user");
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    let roleId: string | undefined;
    if (parsed.data.roleSlug) {
      if (
        parsed.data.roleSlug === "SUPER_ADMIN" &&
        auth.session.role !== "SUPER_ADMIN"
      ) {
        return NextResponse.json(
          { error: "Only Super Admins can grant the Super Admin role." },
          { status: 403 }
        );
      }
      const role = await prisma.role.findUnique({
        where: { slug: parsed.data.roleSlug },
      });
      if (!role) {
        return NextResponse.json({ error: "Selected role not found." }, { status: 404 });
      }
      roleId = role.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.jobTitle !== undefined ? { jobTitle: parsed.data.jobTitle } : {}),
        ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(roleId ? { roleId } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        jobTitle: true,
        phone: true,
        status: true,
        role: { select: { slug: true, name: true } },
      },
    });

    await recordAuditLog({
      actorId: auth.session.sub,
      action: "ADMIN_USER_UPDATED",
      entityType: "User",
      entityId: id,
      details: parsed.data,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handlePrismaError(error, "User");
  }
}
