import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { RoleSlug } from "@prisma/client";

export const SESSION_COOKIE_NAME = "ghr_session";

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: RoleSlug;
  organizationId: string | null;
  iat?: number;
  exp?: number;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be set (min 32 chars in production).");
    }
    return new TextEncoder().encode("dev-fallback-global-hr-secret-key-do-not-use-in-prod");
  }
  return new TextEncoder().encode(secret);
}

export function getSessionTtlSeconds(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS ?? 24);
  const safeHours = Number.isFinite(hours) && hours > 0 && hours <= 720 ? hours : 24;
  return Math.floor(safeHours * 60 * 60);
}

export async function signSessionToken(payload: Omit<SessionPayload, "iat" | "exp">): Promise<string> {
  const ttl = getSessionTtlSeconds();
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
    organizationId: payload.organizationId,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .setIssuer("global-hr")
    .setAudience("global-hr-app")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: "global-hr",
      audience: "global-hr-app",
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role as RoleSlug,
      organizationId:
        typeof payload.organizationId === "string" ? payload.organizationId : null,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySessionToken(raw);
}

export function buildSessionCookieOptions(maxAgeSeconds = getSessionTtlSeconds()) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
