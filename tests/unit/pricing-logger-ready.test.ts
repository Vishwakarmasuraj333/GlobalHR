import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => React.createElement("a", { href, ...rest }, children),
}));

import { PRICING_TIERS, PRICING_MATRIX_ROWS } from "@/config/pricing-plans";
import { PricingShowcaseClient } from "@/components/marketing/PricingShowcaseClient";
import { logger } from "@/lib/monitoring/logger";
import {
  checkDistributedRateLimit,
  resetRateLimitStore,
} from "@/lib/security/rate-limit";

describe("Pricing Plans Dataset & Component", () => {
  it("defines all 5 exact Global HR tiers with unique IDs", () => {
    expect(PRICING_TIERS.map((t) => t.id)).toEqual([
      "essential",
      "standard",
      "professional",
      "enterprise",
      "custom",
    ]);
  });

  it("matches exact GBP pricing progression from Essential FREE to Custom £219.99", () => {
    expect(PRICING_TIERS.map((t) => t.monthlyPriceGbp)).toEqual([
      0, 9.99, 19.99, 59.99, 219.99,
    ]);
  });

  it("highlights Enterprise as Most Popular", () => {
    const enterprise = PRICING_TIERS.find((t) => t.id === "enterprise");
    expect(enterprise?.highlighted).toBe(true);
    expect(enterprise?.badge).toBe("Most Popular");
  });

  it("gives each tier strictly non-empty features and valid internal CTAs", () => {
    for (const tier of PRICING_TIERS) {
      expect(tier.features.length).toBeGreaterThanOrEqual(15);
      expect(tier.highlights.length).toBeGreaterThanOrEqual(4);
      expect(tier.ctaHref.startsWith("/")).toBe(true);
    }
  });

  it("includes comprehensive comparison matrix covering all 5 groups", () => {
    const groups = new Set(PRICING_MATRIX_ROWS.map((r) => r.group));
    expect(groups.size).toBe(5);
    expect(PRICING_MATRIX_ROWS.length).toBeGreaterThanOrEqual(35);
  });

  it("renders PricingShowcaseClient with all 5 tiers, toggle, and sticky matrix", () => {
    const html = renderToStaticMarkup(React.createElement(PricingShowcaseClient));
    for (const label of ["Essential", "FREE", "Standard", "£9.99", "Professional", "£19.99", "Enterprise", "£59.99", "Custom", "£219.99"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain('role="tablist"');
    expect(html).toContain("Compare All 5 Packages");
  });
});

describe("Structured Production Logger", () => {
  it("redacts sensitive fields recursively in JSON log output", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    logger.info("USER_EVENT", {
      email: "a@b.com",
      password: "SuperSecretPassword",
      nested: { token: "abc", apiKey: "re_123", safe: "visible" },
    });
    const parsed = JSON.parse(String(spy.mock.calls[0]?.[0] ?? "{}"));
    expect(parsed.level).toBe("info");
    expect(parsed.event).toBe("USER_EVENT");
    expect(parsed.meta.email).toBe("a@b.com");
    expect(parsed.meta.password).toBe("[REDACTED]");
    expect(parsed.meta.nested.token).toBe("[REDACTED]");
    expect(parsed.meta.nested.apiKey).toBe("[REDACTED]");
    expect(parsed.meta.nested.safe).toBe("visible");
    spy.mockRestore();
  });

  it("writes warn and error levels to corresponding console methods", () => {
    const w = vi.spyOn(console, "warn").mockImplementation(() => {});
    const e = vi.spyOn(console, "error").mockImplementation(() => {});
    logger.warn("WARN_EVT");
    logger.error("ERR_EVT", { code: 500 });
    expect(JSON.parse(String(w.mock.calls[0][0])).level).toBe("warn");
    expect(JSON.parse(String(e.mock.calls[0][0])).level).toBe("error");
    w.mockRestore();
    e.mockRestore();
  });
});

describe("Distributed Rate Limiter (Redis Adapter + Memory Fallback)", () => {
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevTok = process.env.UPSTASH_REDIS_REST_TOKEN;

  beforeEach(() => {
    resetRateLimitStore();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  afterEach(() => {
    if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
    if (prevTok !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevTok;
    vi.restoreAllMocks();
  });

  it("falls back transparently to memory backend when Redis env vars are unset", async () => {
    const r = await checkDistributedRateLimit("dist-mem", 2, 60_000);
    expect(r.allowed).toBe(true);
    expect(r.backend).toBe("memory");
    expect(r.remaining).toBe(1);
  });

  it("uses Redis REST pipeline when UPSTASH credentials are configured", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ result: 3 }, { result: 1 }, { result: 42 }],
      })
    );
    const res = await checkDistributedRateLimit("dist-redis", 2, 60_000);
    expect(res.backend).toBe("redis");
    expect(res.allowed).toBe(false);
    expect(res.remaining).toBe(0);
    expect(res.retryAfterSeconds).toBe(42);
    vi.unstubAllGlobals();
  });

  it("falls back safely to memory limiter when Redis fetch throws", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.test";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    const res = await checkDistributedRateLimit("dist-fail", 2, 60_000);
    expect(res.backend).toBe("memory");
    expect(res.allowed).toBe(true);
    vi.unstubAllGlobals();
  });
});
