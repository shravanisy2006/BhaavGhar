import { beforeAll, describe, expect, it, vi } from "vitest";
import { API, LIMITS } from "@/config";

type Handler = (request: Request) => Promise<Response>;
let parsePOST: Handler;
let decidePOST: Handler;

beforeAll(async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  vi.stubEnv("MARKET_DATA_MODE", "snapshot");
  parsePOST = (await import("@/app/api/parse/route")).POST;
  decidePOST = (await import("@/app/api/decide/route")).POST;
});

let ipCounter = 0;
function post(body: unknown, ip = `10.0.0.${++ipCounter}`): Request {
  return new Request("http://localhost/api/x", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const HERO_INPUT = {
  commodity: "soybean",
  quantityQtl: 50,
  originId: "ausa",
  qualityGrade: "FAQ",
  localBuyerOfferPerQtl: 4150,
  costs: {
    vehicleRatePerKm: 40,
    tripFixedCost: 1000,
    vehicleCapacityQtl: 100,
    hamaliPerQtl: 25,
    commissionPct: 2,
    mandiCessPct: 1,
    transitShrinkagePct: 0.5,
  },
};

describe("POST /api/parse", () => {
  it("parses text with the rule parser when no Gemini key is set", async () => {
    const res = await parsePOST(post({ text: "50 quintal soybean Ausa se, offer 4150" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ method: "rules", originId: "ausa", intent: { quantityQtl: 50 } });
  });

  it("rejects bad requests with a code and field names only", async () => {
    const missing = await parsePOST(post({}));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ error: "INVALID_REQUEST", fields: ["text"] });

    expect((await parsePOST(post({ text: "hi", admin: true }))).status).toBe(400);
    expect((await parsePOST(post("{not json"))).status).toBe(400);
  });

  it("rejects oversized bodies", async () => {
    const res = await parsePOST(post({ text: "a".repeat(LIMITS.maxBodyBytes + 1) }));
    expect(res.status).toBe(413);
  });

  it("stops reading a body that hides its size (no Content-Length)", async () => {
    const big = new TextEncoder().encode(JSON.stringify({ text: "a".repeat(50_000) }));
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let i = 0; i < big.length; i += 1024) controller.enqueue(big.slice(i, i + 1024));
        controller.close();
      },
    });
    const req = new Request("http://localhost/api/parse", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.9.9.9" },
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    expect((await parsePOST(req)).status).toBe(413);
  });

  it("rate-limits a single client", async () => {
    const statuses: number[] = [];
    const limit = API.rateLimits.parse;
    for (let i = 0; i <= limit; i += 1) statuses.push((await parsePOST(post({ text: "soybean" }, "203.0.113.9"))).status);
    expect(statuses.slice(0, limit).every((s) => s === 200)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
  });
});

describe("POST /api/decide", () => {
  it("computes the verdict on the server and explains it", async () => {
    const res = await decidePOST(post({ input: HERO_INPUT, language: "mr" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.verdict.winner.optionId).toBe("latur-apmc");
    expect(body.verdict.localOfferCheck.isOfferBetter).toBe(false);
    expect(body.explanation.method).toBe("rules");
    expect(body.explanation.explanation.headline).toContain("येथे विका");
    expect(body.market.origin).toBe("snapshot");
    expect(body.market.freshness["latur-apmc"].level).toMatch(/FRESH|AGING|STALE/);
  });

  it("rejects an unknown origin", async () => {
    const res = await decidePOST(post({ input: { ...HERO_INPUT, originId: "atlantis" } }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "UNKNOWN_ORIGIN", fields: ["input.originId"] });
  });

  it("reports invalid fields without echoing values", async () => {
    const res = await decidePOST(post({ input: { ...HERO_INPUT, quantityQtl: -5 } }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.fields).toContain("input.quantityQtl");
    expect(JSON.stringify(body)).not.toContain("-5");
  });

  it("ignores no client-sent verdict: extra top-level fields are rejected", async () => {
    const res = await decidePOST(post({ input: HERO_INPUT, verdict: { winner: "pune-apmc" } }));
    expect(res.status).toBe(400);
  });
});
