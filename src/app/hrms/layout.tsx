import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { resolveAdminOrganizationId } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { HrmsShell } from "@/components/hrms/HrmsShell";

export const dynamic = "force-dynamic";

export default async function HrmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/hrms");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: {
      role: true,
      memberships: {
        orderBy: { isPrimary: "desc" },
        take: 1,
        include: { organization: true },
      },
      notifications: { where: { isRead: false }, select: { id: true } },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const isAdmin = isAdminRole(user.role.slug);
  let activeOrgId = user.memberships[0]?.organizationId ?? "";
  let orgName = user.memberships[0]?.organization.name ?? "Global HR Workspace";
  let availableOrgs: Array<{ id: string; name: string; employeesCount: number }> = [];

  if (isAdmin) {
    const [resolvedId, orgs] = await Promise.all([
      resolveAdminOrganizationId(user.id),
      prisma.organization.findMany({
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          _count: { select: { employees: true } },
        },
      }),
    ]);
    availableOrgs = orgs.map((o) => ({
      id: o.id,
      name: o.name,
      employeesCount: o._count.employees,
    }));
    const active = orgs.find((o) => o.id === resolvedId) ?? orgs[0];
    if (active) {
      activeOrgId = active.id;
      orgName = active.name;
    }
  }

  return (
    <HrmsShell
      userName={user.name}
      userEmail={user.email}
      roleName={user.role.name}
      roleSlug={user.role.slug}
      orgName={orgName}
      activeOrgId={activeOrgId}
      availableOrgs={availableOrgs}
      initialUnread={user.notifications.length}
    >
      {children}
    </HrmsShell>
  );
}
