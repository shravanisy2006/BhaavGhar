import { afterEach, describe, expect, it, vi } from "vitest";
import { agmarknetDateToIso, mapAgmarknetRecords } from "@/data/agmarknet";
import { getMarketQuotes } from "@/data/marketData";
import { snapshotQuotes } from "@/data";

const API_KEY = "test-secret-key-123";

function record(overrides: Record<string, unknown> = {}) {
  return {
    state: "Maharashtra",
    district: "Latur",
    market: "Latur",
    commodity: "Soyabean",
    variety: "Yellow",
    grade: "FAQ",
    arrival_date: "09/12/2026",
    min_price: "4300",
    max_price: "4600",
    modal_price: "4480",
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

afterEach(() => vi.restoreAllMocks());

describe("mapAgmarknetRecords", () => {
  it("converts a feed record into a validated live quote", () => {
    const [quote] = mapAgmarknetRecords([record()], "soybean");
    expect(quote).toMatchObject({
      sourceKind: "live",
      mandiId: "latur-apmc",
      commodity: "soybean",
      minPrice: 4300,
      modalPrice: 4480,
      maxPrice: 4600,
      asOfDate: "2026-12-09",
    });
    expect(quote?.source).toMatch(/Agmarknet/);
  });

  it("skips records from other states, other crops, unknown markets, or with bad prices", () => {
    const out = mapAgmarknetRecords(
      [
        record({ state: "Karnataka" }),
        record({ commodity: "Onion" }),
        record({ market: "Mumbai" }),
        record({ min_price: "5000" }),
        record({ modal_price: "abc" }),
        record({ arrival_date: "2026-12-09" }),
        "not even an object",
      ],
      "soybean",
    );
    expect(out).toEqual([]);
  });

  it("keeps only the latest record per mandi", () => {
    const out = mapAgmarknetRecords(
      [record({ arrival_date: "07/12/2026", modal_price: "4400" }), record({ modal_price: "4480" })],
      "soybean",
    );
    expect(out).toHaveLength(1);
    expect(out[0]?.modalPrice).toBe(4480);
  });

  it("converts dd/mm/yyyy dates to ISO", () => {
    expect(agmarknetDateToIso("08/12/2026")).toBe("2026-12-08");
  });
});

describe("getMarketQuotes", () => {
  it("uses only the snapshot in snapshot mode and never calls the network", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const result = await getMarketQuotes("soybean", { mode: "snapshot", apiKey: API_KEY, fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.origin).toBe("snapshot");
    expect(result.fallbackReason).toBeUndefined();
    expect(result.quotes).toEqual(snapshotQuotes("soybean"));
  });

  it("falls back with NO_API_KEY when live mode has no key", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const result = await getMarketQuotes("soybean", { mode: "live-with-fallback", fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result).toMatchObject({ origin: "snapshot", fallbackReason: "NO_API_KEY" });
  });

  it.each([
    ["network error", () => Promise.reject(new TypeError("fetch failed")), "LIVE_REQUEST_FAILED"],
    ["timeout", () => Promise.reject(new DOMException("timed out", "TimeoutError")), "LIVE_TIMEOUT"],
    ["HTTP 500", () => Promise.resolve(jsonResponse({}, 500)), "LIVE_REQUEST_FAILED"],
    ["malformed body", () => Promise.resolve(jsonResponse({ nope: true })), "LIVE_INVALID_RESPONSE"],
    ["non-JSON body", () => Promise.resolve(new Response("<html>")), "LIVE_INVALID_RESPONSE"],
    ["no matching records", () => Promise.resolve(jsonResponse({ records: [] })), "LIVE_NO_MATCHING_RECORDS"],
  ] as const)("falls back to the snapshot on %s", async (_label, impl, reason) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi.fn<typeof fetch>(impl);
    const result = await getMarketQuotes("soybean", { mode: "live-with-fallback", apiKey: API_KEY, fetchImpl });
    expect(result).toMatchObject({ origin: "snapshot", fallbackReason: reason });
    expect(result.quotes).toEqual(snapshotQuotes("soybean"));
  });

  it("never leaks the API key into logs when the live call fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi.fn<typeof fetch>(() => Promise.reject(new TypeError("fetch failed")));
    await getMarketQuotes("soybean", { mode: "live-with-fallback", apiKey: API_KEY, fetchImpl });
    const logged = warn.mock.calls.flat().join(" ");
    expect(logged).not.toContain(API_KEY);
  });

  it("merges live quotes over the snapshot and keeps per-quote provenance", async () => {
    const fetchImpl = vi.fn<typeof fetch>(() => Promise.resolve(jsonResponse({ records: [record()] })));
    const result = await getMarketQuotes("soybean", { mode: "live-with-fallback", apiKey: API_KEY, fetchImpl });
    expect(result.origin).toBe("mixed");
    const latur = result.quotes.find((q) => q.mandiId === "latur-apmc");
    const pune = result.quotes.find((q) => q.mandiId === "pune-apmc");
    expect(latur?.sourceKind).toBe("live");
    expect(latur?.modalPrice).toBe(4480);
    expect(pune?.sourceKind).toBe("snapshot");
    expect(result.quotes).toHaveLength(snapshotQuotes("soybean").length);
  });

  it("reports origin 'live' when every mandi has live data", async () => {
    const markets = snapshotQuotes("soybean").map((q) => q.district);
    const records = markets.map((m) => record({ market: m, district: m }));
    const fetchImpl = vi.fn<typeof fetch>(() => Promise.resolve(jsonResponse({ records })));
    const result = await getMarketQuotes("soybean", { mode: "live-with-fallback", apiKey: API_KEY, fetchImpl });
    expect(result.origin).toBe("live");
  });

  it("asks data.gov.in for the right commodity in Maharashtra", async () => {
    const fetchImpl = vi.fn<typeof fetch>(() => Promise.resolve(jsonResponse({ records: [] })));
    await getMarketQuotes("tur", { mode: "live-with-fallback", apiKey: API_KEY, fetchImpl });
    const url = new URL(String(fetchImpl.mock.calls[0]?.[0]));
    expect(url.hostname).toBe("api.data.gov.in");
    expect(url.searchParams.get("filters[state.keyword]")).toBe("Maharashtra");
    expect(url.searchParams.get("filters[commodity]")).toBe("Arhar (Tur/Red Gram)(Whole)");
  });
});
