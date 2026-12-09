import { API } from "@/config";

/**
 * Small fixed-window rate limiter, kept in memory per server instance.
 * Enough to stop a single client from hammering the Gemini-backed routes
 * during a demo; a multi-instance deployment would use a shared store.
 */
export class RateLimiter {
  private readonly hits = new Map<string, { count: number; windowStart: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys: number = API.rateLimitMaxClients,
  ) {}

  /** Returns true if this request is allowed. */
  check(key: string, now: number = Date.now()): boolean {
    const entry = this.hits.get(key);
    if (!entry || now - entry.windowStart >= this.windowMs) {
      if (this.hits.size >= this.maxKeys) this.hits.clear();
      this.hits.set(key, { count: 1, windowStart: now });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }
}

/**
 * Best-effort client key from proxy headers. Behind one trusted proxy (e.g. Cloud
 * Run's front end), the proxy appends the real client IP as the LAST entry of
 * X-Forwarded-For; earlier entries are client-controlled and easy to spoof.
 */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}
