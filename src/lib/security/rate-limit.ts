type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitEntry>();
const MAX_BUCKETS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  backend?: "redis" | "memory";
}

function pruneExpiredBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, entry] of buckets.entries()) {
    if (now >= entry.resetAt) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_BUCKETS) {
    const excess = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

/**
 * Synchronous in-memory sliding-window rate limiter with automatic pruning.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeWindow = Math.max(1000, Math.floor(windowMs));

  pruneExpiredBuckets(now);

  const entry = buckets.get(key);
  if (!entry || now >= entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + safeWindow });
    return {
      allowed: true,
      remaining: Math.max(0, safeLimit - 1),
      retryAfterSeconds: 0,
      backend: "memory",
    };
  }

  if (entry.count >= safeLimit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      backend: "memory",
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, safeLimit - entry.count),
    retryAfterSeconds: 0,
    backend: "memory",
  };
}

/**
 * Distributed multi-instance rate limiter using Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 * Transparently falls back to in-memory checkRateLimit otherwise.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) {
    return checkRateLimit(key, limit, windowMs);
  }

  const safeLimit = Math.max(1, Math.floor(limit));
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const namespacedKey = `ghr:rl:${key}`;

  try {
    const res = await fetch(`${redisUrl.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", namespacedKey],
        ["EXPIRE", namespacedKey, windowSeconds, "NX"],
        ["TTL", namespacedKey],
      ]),
      cache: "no-store",
    });

    if (!res.ok) {
      return checkRateLimit(key, safeLimit, windowMs);
    }

    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 1);
    const ttl = Math.max(1, Number(data?.[2]?.result ?? windowSeconds));

    return {
      allowed: count <= safeLimit,
      remaining: Math.max(0, safeLimit - count),
      retryAfterSeconds: count > safeLimit ? ttl : 0,
      backend: "redis",
    };
  } catch {
    return checkRateLimit(key, safeLimit, windowMs);
  }
}

export function resetRateLimitStore(): void {
  buckets.clear();
}

export function getRateLimitBucketCount(): number {
  return buckets.size;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim().slice(0, 64);
  }
  return "127.0.0.1";
}
