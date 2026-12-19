import { RoleSlug } from "@prisma/client";
import { NextResponse } from "next/server";
import { getServerSession, type SessionPayload } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { isValidUuid } from "@/lib/security/http";

export interface TenantContext {
  session: SessionPayload;
  organizationId: string;
  isAdmin: boolean;
  canManageHr: boolean;
  canViewSalary: boolean;
}

export function canManageHrRole(role: RoleSlug | string): boolean {
  return (
    role === RoleSlug.SUPER_ADMIN ||
    role === RoleSlug.ADMIN ||
    role === RoleSlug.HR_MANAGER
  );
}

export function canViewSalaryRole(role: RoleSlug | string): boolean {
  return (
    role === RoleSlug.SUPER_ADMIN ||
    role === RoleSlug.ADMIN ||
    role === RoleSlug.HR_MANAGER
  );
}

/**
 * Enforces authentication AND strict organisation-level tenant isolation on the server.
 * Non-admin users are ALWAYS locked to their own database-verified primary organization.
 * Admins may optionally pass `requestedOrgId` to inspect a specific tenant.
 */
export async function requireTenantSession(
  requestedOrgId?: string | null
): Promise<{ ctx: TenantContext; error?: never } | { ctx?: never; error: NextResponse }> {
  const session = await getServerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  const isAdmin = isAdminRole(session.role);

  let organizationId: string | null = null;

  if (isAdmin && requestedOrgId) {
    if (!isValidUuid(requestedOrgId)) {
      return {
        error: NextResponse.json({ error: "Invalid organization ID." }, { status: 400 }),
      };
    }
    const org = await prisma.organization.findUnique({
      where: { id: requestedOrgId },
      select: { id: true },
    });
    if (!org) {
      return {
        error: NextResponse.json({ error: "Organization not found." }, { status: 404 }),
      };
    }
    organizationId = org.id;
  } else {
    // Re-verify membership against PostgreSQL rather than blindly trusting token claims
    const membership = await prisma.organizationMember.findFirst({
      where: { userId: session.sub },
      orderBy: { isPrimary: "desc" },
      select: { organizationId: true },
    });
    organizationId = membership?.organizationId ?? null;

    if (!organizationId && isAdmin) {
      const firstOrg = await prisma.organization.findFirst({
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      organizationId = firstOrg?.id ?? null;
    }
  }

  if (!organizationId) {
    return {
      error: NextResponse.json(
        { error: "No organization workspace is assigned to your account." },
        { status: 403 }
      ),
    };
  }

  return {
    ctx: {
      session,
      organizationId,
      isAdmin,
      canManageHr: canManageHrRole(session.role),
      canViewSalary: canViewSalaryRole(session.role),
    },
  };
}

export function requireHrManager(ctx: TenantContext): NextResponse | null {
  if (!ctx.canManageHr) {
    return NextResponse.json(
      { error: "Forbidden. HR Manager or Administrator permissions required." },
      { status: 403 }
    );
  }
  return null;
}
