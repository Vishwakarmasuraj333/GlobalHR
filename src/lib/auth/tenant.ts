import { RoleSlug } from "@prisma/client";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerSession, type SessionPayload } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { isValidUuid } from "@/lib/security/http";

export const ACTIVE_ORG_COOKIE = "ghr_active_org";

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
 * Resolves the active organization for an authenticated Admin role, checking:
 * 1) Explicit requestedOrgId (query param)
 * 2) Admin's ghr_active_org cookie
 * 3) Admin's primary org if it has employees, else first org with employees, else first org overall.
 */
export async function resolveAdminOrganizationId(
  userId: string,
  requestedOrgId?: string | null
): Promise<string | null> {
  if (requestedOrgId && isValidUuid(requestedOrgId)) {
    const org = await prisma.organization.findUnique({
      where: { id: requestedOrgId },
      select: { id: true },
    });
    if (org) return org.id;
  }

  try {
    const cookieStore = await cookies();
    const cookieOrgId = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;
    if (cookieOrgId && isValidUuid(cookieOrgId)) {
      const org = await prisma.organization.findUnique({
        where: { id: cookieOrgId },
        select: { id: true },
      });
      if (org) return org.id;
    }
  } catch {
    // Non-request context fallback
  }

  const membership = await prisma.organizationMember.findFirst({
    where: { userId },
    orderBy: { isPrimary: "desc" },
    select: {
      organizationId: true,
      organization: { select: { _count: { select: { employees: true } } } },
    },
  });
  if (membership && membership.organization._count.employees > 0) {
    return membership.organizationId;
  }

  const orgWithEmployees = await prisma.organization.findFirst({
    where: { employees: { some: {} } },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (orgWithEmployees) return orgWithEmployees.id;

  if (membership) return membership.organizationId;

  const firstOrg = await prisma.organization.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  return firstOrg?.id ?? null;
}

/**
 * Enforces authentication AND strict organisation-level tenant isolation on the server.
 * Non-admin users are ALWAYS locked to their own database-verified primary organization.
 * Admins may pass `requestedOrgId` or use the `ghr_active_org` tenant switcher cookie.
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

  if (isAdmin) {
    if (requestedOrgId) {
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
      organizationId = await resolveAdminOrganizationId(session.sub);
    }
  } else {
    // Re-verify membership against PostgreSQL rather than blindly trusting token claims
    const membership = await prisma.organizationMember.findFirst({
      where: { userId: session.sub },
      orderBy: { isPrimary: "desc" },
      select: { organizationId: true },
    });
    organizationId = membership?.organizationId ?? null;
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
