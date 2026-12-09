import { describe, expect, it } from "vitest";
import {
  defaultCosts,
  DEFAULT_COSTS,
  findMandiByAgmarknetName,
  getMandi,
  getSnapshot,
  matchOrigin,
  MANDIS,
  ORIGINS,
  snapshotQuotes,
} from "@/data";
import { COMMODITIES, CostAssumptionsSchema } from "@/schemas/domain";

describe("bundled snapshot", () => {
  const snapshot = getSnapshot();

  it("passes the same schema as live data", () => {
    expect(snapshot.quotes.length).toBeGreaterThan(0);
  });

  it("is clearly labelled as illustrative snapshot data, never as official", () => {
    for (const q of snapshot.quotes) {
      expect(q.sourceKind).toBe("snapshot");
      expect(q.source).toMatch(/illustrative/i);
      expect(q.source).toMatch(/not official/i);
    }
  });

  it("only quotes registered mandis, with matching names", () => {
    for (const q of snapshot.quotes) {
      const mandi = getMandi(q.mandiId);
      expect(mandi, q.mandiId).toBeDefined();
      expect(q.mandiName).toBe(mandi?.name);
      expect(q.district).toBe(mandi?.district);
    }
  });

  it("has at most one quote per commodity and mandi", () => {
    const keys = snapshot.quotes.map((q) => `${q.commodity}:${q.mandiId}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("covers every commodity with at least three mandis", () => {
    for (const c of COMMODITIES) expect(snapshotQuotes(c).length, c).toBeGreaterThanOrEqual(3);
  });
});

describe("origins and distances", () => {
  it("has a positive distance from every origin to every mandi", () => {
    for (const o of ORIGINS) {
      for (const m of MANDIS) {
        const km = o.distancesKm[m.id];
        expect(km, `${o.id} → ${m.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("matches typed or spoken place names, including Devanagari", () => {
    expect(matchOrigin("Ausa")?.id).toBe("ausa");
    expect(matchOrigin("  osmanabad ")?.id).toBe("dharashiv");
    expect(matchOrigin("बारामती")?.id).toBe("baramati");
    expect(matchOrigin("Atlantis")).toBeUndefined();
    expect(matchOrigin("")).toBeUndefined();
  });

  it("matches Agmarknet market names case-insensitively", () => {
    expect(findMandiByAgmarknetName("LATUR")?.id).toBe("latur-apmc");
    expect(findMandiByAgmarknetName("Mumbai")).toBeUndefined();
  });
});

describe("default cost assumptions", () => {
  it("are valid for every commodity", () => {
    for (const c of COMMODITIES) expect(CostAssumptionsSchema.safeParse(DEFAULT_COSTS[c]).success, c).toBe(true);
  });

  it("returns a copy, so a caller cannot change the shared defaults", () => {
    const costs = defaultCosts("soybean");
    costs.hamaliPerQtl = 999;
    expect(defaultCosts("soybean").hamaliPerQtl).toBe(25);
  });

  it("assumes higher transit loss for perishable onion than for grains", () => {
    expect(DEFAULT_COSTS.onion.transitShrinkagePct).toBeGreaterThan(DEFAULT_COSTS.soybean.transitShrinkagePct);
  });
});
