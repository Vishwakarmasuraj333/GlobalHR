import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/monitoring/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  const checks = {
    database: false,
    authSecretConfigured: Boolean(
      process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
    ),
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
    appUrlConfigured: Boolean(process.env.NEXT_PUBLIC_APP_URL),
    redisConfigured: Boolean(
      process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ),
    emailProviderConfigured: Boolean(process.env.RESEND_API_KEY),
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    storageConfigured: Boolean(process.env.S3_BUCKET),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (error) {
    logger.error("READINESS_DB_CHECK_FAILED", {
      message: error instanceof Error ? error.message : String(error),
    });
  }

  const isProd = process.env.NODE_ENV === "production";
  const ready =
    checks.database &&
    checks.databaseUrlConfigured &&
    (!isProd || checks.authSecretConfigured);

  return NextResponse.json(
    {
      status: ready ? "ready" : "not_ready",
      latencyMs: Date.now() - startedAt,
      checks,
      timestamp: new Date().toISOString(),
    },
    {
      status: ready ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
