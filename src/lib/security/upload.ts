const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".csv",
  ".docx",
]);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadValidationResult {
  ok: boolean;
  error?: string;
  safeFilename?: string;
}

export function sanitizeUploadFilename(raw: string): string {
  const base = raw.replace(/^.*[/\\]/, "");
  return base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 120);
}

export function validateUploadMetadata(params: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}): UploadValidationResult {
  if (!params.filename || typeof params.filename !== "string") {
    return { ok: false, error: "Filename is required." };
  }
  const safeFilename = sanitizeUploadFilename(params.filename);
  const dotIdx = safeFilename.lastIndexOf(".");
  const ext = dotIdx >= 0 ? safeFilename.slice(dotIdx).toLowerCase() : "";

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: `Unsupported file extension '${ext || "none"}'. Allowed: PDF, PNG, JPG, WEBP, CSV, DOCX.`,
    };
  }
  if (!ALLOWED_MIME_TYPES.has(params.mimeType.toLowerCase())) {
    return {
      ok: false,
      error: `Unsupported MIME type '${params.mimeType}'.`,
    };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: "File size must be greater than zero." };
  }
  if (params.sizeBytes > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File exceeds maximum allowed size of 10 MB." };
  }

  return { ok: true, safeFilename };
}

export function isObjectStorageConfigured(): boolean {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_REGION &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}
