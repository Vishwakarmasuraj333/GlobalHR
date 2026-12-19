import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { isObjectStorageConfigured, validateUploadMetadata } from "@/lib/security/upload";

const uploadMetaSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(3).max(120),
  sizeBytes: z.number().int().positive(),
  category: z.enum(["EMPLOYEE_DOCUMENT", "COMPANY_LOGO", "RESUME", "AVATAR"]).default("EMPLOYEE_DOCUMENT"),
});

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;

  const configured = isObjectStorageConfigured();
  return NextResponse.json({
    storageConfigured: configured,
    provider: configured ? (process.env.S3_ENDPOINT ? "S3-compatible (R2/Custom)" : "AWS S3") : null,
    requiredEnvVars: ["S3_BUCKET", "S3_REGION", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"],
    documents: [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = uploadMetaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid file upload metadata.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const check = validateUploadMetadata({
    filename: parsed.data.filename,
    mimeType: parsed.data.mimeType,
    sizeBytes: parsed.data.sizeBytes,
  });
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  if (!isObjectStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Object storage is not configured. Set S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY to enable real S3/Cloudflare R2 uploads.",
        storageConfigured: false,
        validatedFilename: check.safeFilename,
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      error:
        "S3 signing adapter credentials detected, but presigned URL generation requires installing the provider SDK (@aws-sdk/client-s3) before live upload dispatch.",
      storageConfigured: true,
      validatedFilename: check.safeFilename,
    },
    { status: 501 }
  );
}
