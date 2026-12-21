import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: auth.session.sub },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return NextResponse.json({ notifications });
  } catch {
    return NextResponse.json(
      { error: "Unable to load notifications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json().catch(() => ({}))) as { id?: string };
    if (body.id) {
      await prisma.notification.updateMany({
        where: { id: body.id, userId: auth.session.sub },
        data: { isRead: true },
      });
    } else {
      await prisma.notification.updateMany({
        where: { userId: auth.session.sub, isRead: false },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update notifications." },
      { status: 500 }
    );
  }
}
