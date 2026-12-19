import { NextRequest, NextResponse } from "next/server";
import { getServerSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (session) {
    await recordAuditLog({
      actorId: session.sub,
      action: "LOGOUT",
      entityType: "User",
      entityId: session.sub,
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
