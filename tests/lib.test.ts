import { describe, expect, it } from "vitest";
import { readBodyWithLimit } from "@/lib/http";
import { clientKey, RateLimiter } from "@/lib/rateLimit";

describe("clientKey", () => {
  it("uses the proxy-appended (last) X-Forwarded-For entry, which the client cannot spoof", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" }))).toBe("203.0.113.7");
    expect(clientKey(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientKey(new Headers())).toBe("unknown");
  });
});

describe("RateLimiter", () => {
  it("allows up to the limit per window, then blocks, then resets", () => {
    const limiter = new RateLimiter(2, 1_000);
    expect([limiter.check("a", 0), limiter.check("a", 10), limiter.check("a", 20)]).toEqual([true, true, false]);
    expect(limiter.check("b", 20)).toBe(true);
    expect(limiter.check("a", 1_000)).toBe(true);
  });

  it("caps memory by clearing when too many clients are tracked", () => {
    const limiter = new RateLimiter(1, 1_000, 2);
    limiter.check("a", 0);
    limiter.check("b", 0);
    expect(limiter.check("c", 0)).toBe(true);
    expect(limiter.check("a", 0)).toBe(true);
  });
});

describe("readBodyWithLimit", () => {
  const req = (body?: string) => new Request("http://x/", { method: "POST", body });

  it("returns the text when within the limit, including multi-byte characters", async () => {
    expect(await readBodyWithLimit(req("सोयाबीन"), 100)).toBe("सोयाबीन");
  });

  it("returns null once the byte limit is passed", async () => {
    expect(await readBodyWithLimit(req("x".repeat(101)), 100)).toBeNull();
  });

  it("treats a missing body as empty", async () => {
    expect(await readBodyWithLimit(new Request("http://x/"), 100)).toBe("");
  });
});
