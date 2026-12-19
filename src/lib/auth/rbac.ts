import { RoleSlug } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getServerSession, type SessionPayload } from "@/lib/auth/session";

const ADMIN_ROLES: RoleSlug[] = [RoleSlug.SUPER_ADMIN, RoleSlug.ADMIN];

export function isAdminRole(role: RoleSlug | string): boolean {
  return ADMIN_ROLES.includes(role as RoleSlug);
}

export function isPartnerRole(role: RoleSlug | string): boolean {
  return (
    role === RoleSlug.PARTNER ||
    role === RoleSlug.ADMIN ||
    role === RoleSlug.SUPER_ADMIN
  );
}

export async function getRolePermissions(role: RoleSlug): Promise<string[]> {
  const record = await prisma.role.findUnique({
    where: { slug: role },
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  });
  if (!record) return [];
  return record.permissions.map((rp) => rp.permission.key);
}

export async function hasPermission(role: RoleSlug, permissionKey: string): Promise<boolean> {
  if (role === RoleSlug.SUPER_ADMIN) return true;
  const perms = await getRolePermissions(role);
  return perms.includes(permissionKey);
}

export async function requireApiAuth(): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export async function requireApiPermission(
  permissionKey: string
): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const auth = await requireApiAuth();
  if (auth.error) return auth;

  const allowed = await hasPermission(auth.session.role, permissionKey);
  if (!allowed) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }
  return { session: auth.session };
}

export async function requireApiAdmin(): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const auth = await requireApiAuth();
  if (auth.error) return auth;

  if (!isAdminRole(auth.session.role)) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Administrator access required." },
        { status: 403 }
      ),
    };
  }
  return { session: auth.session };
}
