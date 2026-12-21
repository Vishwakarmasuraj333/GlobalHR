import { NextRequest, NextResponse } from "next/server";
import { RoleSlug } from "@prisma/client";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { getClientIp } from "@/lib/security/rate-limit";
import { handlePrismaError } from "@/lib/security/http";
import { recordAuditLog } from "@/services/audit.service";

const togglePermissionSchema = z.object({
  roleId: z.string().uuid(),
  permissionId: z.string().uuid(),
  granted: z.boolean(),
});

export async function GET() {
  const auth = await requireApiPermission("roles.read");
  if (auth.error) return auth.error;

  try {
    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        include: {
          permissions: { include: { permission: true } },
          _count: { select: { users: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.permission.findMany({ orderBy: { key: "asc" } }),
    ]);

    return NextResponse.json({
      roles: roles.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        description: r.description,
        usersCount: r._count.users,
        permissionKeys: r.permissions.map((rp) => rp.permission.key),
      })),
      permissions,
    });
  } catch (error) {
    return handlePrismaError(error, "Roles and permissions");
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("roles.write");
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = togglePermissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid role permission update payload.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { roleId, permissionId, granted } = parsed.data;

  try {
    const [role, permission] = await Promise.all([
      prisma.role.findUnique({ where: { id: roleId } }),
      prisma.permission.findUnique({ where: { id: permissionId } }),
    ]);

    if (!role) {
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    }
    if (!permission) {
      return NextResponse.json({ error: "Permission not found." }, { status: 404 });
    }

    // Prevent administrative lockout: SUPER_ADMIN permissions cannot be revoked.
    if (role.slug === RoleSlug.SUPER_ADMIN && !granted) {
      return NextResponse.json(
        { error: "SUPER_ADMIN permissions cannot be revoked to prevent platform lockout." },
        { status: 403 }
      );
    }

    if (granted) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId, permissionId } },
        update: {},
        create: { roleId, permissionId },
      });
    } else {
      await prisma.rolePermission.deleteMany({
        where: { roleId, permissionId },
      });
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      action: granted ? "ROLE_PERMISSION_GRANTED" : "ROLE_PERMISSION_REVOKED",
      entityType: "RolePermission",
      entityId: `${roleId}:${permissionId}`,
      details: {
        roleSlug: role.slug,
        permissionKey: permission.key,
        granted,
      },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    const updated = await prisma.rolePermission.findMany({
      where: { roleId },
      include: { permission: { select: { key: true } } },
    });

    return NextResponse.json({
      roleId,
      roleSlug: role.slug,
      permissionKey: permission.key,
      granted,
      permissionKeys: updated.map((rp) => rp.permission.key),
    });
  } catch (error) {
    return handlePrismaError(error, "Role permission");
  }
}
