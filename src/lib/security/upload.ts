import crypto from "node:crypto";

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

/**
 * Generates a strictly tenant-scoped object key: `<orgId>/<category>/<uuid>-<safeFilename>`.
 */
export function buildTenantObjectKey(
  organizationId: string,
  category: string,
  safeFilename: string
): string {
  const safeCat = category.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  return `${organizationId}/${safeCat}/${crypto.randomUUID()}-${sanitizeUploadFilename(safeFilename)}`;
}

/**
 * Verifies an object key belongs strictly to the caller's tenant and contains
 * no path-traversal sequences, null bytes, or leading slashes.
 */
export function isKeyOwnedByTenant(objectKey: string, organizationId: string): boolean {
  if (!objectKey || !organizationId) return false;
  if (objectKey.includes("..") || objectKey.includes("\0") || objectKey.includes("\\")) {
    return false;
  }
  if (objectKey.startsWith("/")) return false;
  return objectKey.startsWith(`${organizationId}/`);
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export interface PresignedUrlParams {
  method: "GET" | "PUT";
  objectKey: string;
  expiresInSeconds?: number;
  contentType?: string;
}

export interface PresignedUrlResult {
  url: string;
  objectKey: string;
  expiresInSeconds: number;
  method: "GET" | "PUT";
  provider: string;
}

/**
 * Generates an AWS Signature Version 4 presigned URL compatible with both
 * AWS S3 and Cloudflare R2 (via optional S3_ENDPOINT) with zero extra SDK deps.
 */
export function createS3PresignedUrl(params: PresignedUrlParams): PresignedUrlResult {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const customEndpoint = process.env.S3_ENDPOINT?.replace(/\/$/, "");

  if (!bucket || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("OBJECT_STORAGE_NOT_CONFIGURED");
  }

  const expiresIn = Math.min(900, Math.max(60, Math.floor(params.expiresInSeconds ?? 300)));
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const service = "s3";

  const encodedKey = params.objectKey
    .split("/")
    .map((segment) => encodeRfc3986(segment))
    .join("/");

  let protocol = "https:";
  let host = `${bucket}.s3.${region}.amazonaws.com`;
  let canonicalUri = `/${encodedKey}`;

  if (customEndpoint) {
    const parsedEndpoint = new URL(customEndpoint);
    protocol = parsedEndpoint.protocol;
    host = parsedEndpoint.host;
    canonicalUri = `/${encodeRfc3986(bucket)}/${encodedKey}`;
  }

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const signedHeadersList =
    params.method === "PUT" && params.contentType ? ["content-type", "host"] : ["host"];
  const signedHeaders = signedHeadersList.join(";");

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expiresIn)],
    ["X-Amz-SignedHeaders", signedHeaders],
  ];
  queryParams.sort(([a], [b]) => a.localeCompare(b));
  const canonicalQueryString = queryParams
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalHeaders =
    params.method === "PUT" && params.contentType
      ? `content-type:${params.contentType}\nhost:${host}\n`
      : `host:${host}\n`;

  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    crypto.createHash("sha256").update(canonicalRequest, "utf8").digest("hex"),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const url = `${protocol}//${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  return {
    url,
    objectKey: params.objectKey,
    expiresInSeconds: expiresIn,
    method: params.method,
    provider: customEndpoint ? "S3-compatible (R2/Custom)" : "AWS S3",
  };
}
