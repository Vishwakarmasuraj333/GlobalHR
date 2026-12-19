import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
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

  let orgName = user.memberships[0]?.organization.name ?? null;
  if (!orgName && isAdminRole(user.role.slug)) {
    const firstOrg = await prisma.organization.findFirst({
      orderBy: { createdAt: "asc" },
      select: { name: true },
    });
    orgName = firstOrg?.name ?? "Global HR Platform";
  }

  return (
    <HrmsShell
      userName={user.name}
      userEmail={user.email}
      roleName={user.role.name}
      roleSlug={user.role.slug}
      orgName={orgName ?? "Global HR Workspace"}
      initialUnread={user.notifications.length}
    >
      {children}
    </HrmsShell>
  );
}
