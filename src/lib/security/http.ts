import { NextResponse } from "next/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function invalidIdResponse(label = "resource"): NextResponse {
  return NextResponse.json(
    { error: `Invalid ${label} ID format.` },
    { status: 400 }
  );
}

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(
  searchParams: URLSearchParams,
  defaultLimit = 25,
  maxLimit = 100
): PaginationParams {
  const rawPage = Number(searchParams.get("page") ?? 1);
  const rawLimit = Number(searchParams.get("limit") ?? defaultLimit);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function handlePrismaError(
  error: unknown,
  entityName = "Record"
): NextResponse {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  if (code === "P2025") {
    return NextResponse.json({ error: `${entityName} not found.` }, { status: 404 });
  }
  if (code === "P2002") {
    return NextResponse.json(
      { error: `${entityName} already exists with those unique details.` },
      { status: 409 }
    );
  }
  if (code === "P2023") {
    return NextResponse.json(
      { error: `Invalid ${entityName.toLowerCase()} identifier.` },
      { status: 400 }
    );
  }
  console.error(`[api] Unexpected ${entityName} error:`, error);
  return NextResponse.json(
    { error: `Unable to update ${entityName.toLowerCase()} right now.` },
    { status: 500 }
  );
}

/**
 * Prevents CSV formula injection when exporting user-supplied fields.
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  const trimmed = str.replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replaceAll('"', '""')}"`;
}
