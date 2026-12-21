import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import {
  buildTenantObjectKey,
  createS3PresignedUrl,
  isKeyOwnedByTenant,
  isObjectStorageConfigured,
  validateUploadMetadata,
} from "@/lib/security/upload";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

const uploadMetaSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(3).max(120),
  sizeBytes: z.number().int().positive(),
  category: z.enum(["EMPLOYEE_DOCUMENT", "COMPANY_LOGO", "RESUME", "AVATAR"]).default("EMPLOYEE_DOCUMENT"),
});

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const auth = await requireTenantSession(sp.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const downloadKey = sp.get("downloadKey");
  if (downloadKey) {
    if (!isKeyOwnedByTenant(downloadKey, ctx.organizationId)) {
      return NextResponse.json(
        { error: "Forbidden. You cannot access documents belonging to another organization." },
        { status: 403 }
      );
    }

    if (!isObjectStorageConfigured()) {
      return NextResponse.json(
        {
          error:
            "Object storage is not configured. Set S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY to enable secure document downloads.",
          storageConfigured: false,
        },
        { status: 503 }
      );
    }

    const signed = createS3PresignedUrl({
      method: "GET",
      objectKey: downloadKey,
      expiresInSeconds: 300,
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "DOCUMENT_DOWNLOAD_SIGNED",
      entityType: "Document",
      entityId: downloadKey.slice(0, 120),
      details: { organizationId: ctx.organizationId },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({
      storageConfigured: true,
      downloadUrl: signed.url,
      expiresInSeconds: signed.expiresInSeconds,
      objectKey: signed.objectKey,
    });
  }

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
  if (!check.ok || !check.safeFilename) {
    return NextResponse.json({ error: check.error ?? "Invalid file metadata." }, { status: 400 });
  }

  const objectKey = buildTenantObjectKey(
    ctx.organizationId,
    parsed.data.category,
    check.safeFilename
  );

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

  const signed = createS3PresignedUrl({
    method: "PUT",
    objectKey,
    contentType: parsed.data.mimeType.toLowerCase(),
    expiresInSeconds: 300,
  });

  await recordAuditLog({
    actorId: ctx.session.sub,
    action: "DOCUMENT_UPLOAD_SIGNED",
    entityType: "Document",
    entityId: objectKey.slice(0, 120),
    details: {
      organizationId: ctx.organizationId,
      category: parsed.data.category,
      mimeType: parsed.data.mimeType,
      sizeBytes: parsed.data.sizeBytes,
    },
    ipAddress: getClientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({
    storageConfigured: true,
    provider: signed.provider,
    objectKey: signed.objectKey,
    uploadUrl: signed.url,
    method: signed.method,
    expiresInSeconds: signed.expiresInSeconds,
    validatedFilename: check.safeFilename,
  });
}
