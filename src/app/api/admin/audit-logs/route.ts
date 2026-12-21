import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { parsePagination } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("audit.read");
  if (auth.error) return auth.error;

  const { searchParams } = request.nextUrl;
  const { page, limit, skip } = parsePagination(searchParams, 50, 100);
  const actionFilter = sanitizeText(searchParams.get("action") ?? "");

  const where = actionFilter
    ? { action: { contains: actionFilter, mode: "insensitive" as const } }
    : undefined;

  try {
    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          actor: { select: { name: true, email: true } },
        },
      }),
    ]);

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load audit logs at this time." },
      { status: 500 }
    );
  }
}
