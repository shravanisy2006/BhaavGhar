import { describe, expect, it } from "vitest";
import { defaultCosts, getOrigin, snapshotQuotes } from "@/data";
import { decide, type FlipPoint, type Verdict } from "@/engine";
import { headlineTrap } from "@/lib/verdictData";
import type { CostAssumptions, DecisionInputRaw } from "@/schemas/domain";

/**
 * The stories the demo tells, checked as behaviour against the bundled snapshot:
 * each claim on screen ("Pune would win below ₹X/km") must actually come true
 * when that input is changed. No figure here is pinned to the data.
 */
type Commodity = "soybean" | "tur";

function run(commodity: Commodity, quantityQtl: number, extra: Partial<DecisionInputRaw> = {}, costs: Partial<CostAssumptions> = {}): Verdict {
  const origin = getOrigin("ausa");
  if (!origin) throw new Error("unknown origin ausa");
  return decide(
    { commodity, quantityQtl, originId: "ausa", qualityGrade: "FAQ", ...extra, costs: { ...defaultCosts(commodity), ...costs } },
    snapshotQuotes(commodity),
    origin.distancesKm,
  );
}

const flip = (v: Verdict, p: FlipPoint["parameter"]) => {
  const f = v.flipPoints.find((x) => x.parameter === p);
  if (!f) throw new Error(`no ${p} flip point`);
  return f;
};
const total = (v: Verdict, id: string) => v.ranked.find((r) => r.optionId === id)?.totalTakeHome ?? Number.NaN;

describe("hero demo: 50 qtl soybean from Ausa", () => {
  const v = run("soybean", 50);
  const near = v.winner.optionId;
  const far = v.runnerUp?.optionId ?? "";

  it("recommends the nearer mandi over the one with the higher price", () => {
    expect(v.winner.headlinePerQtl).toBeLessThan(v.runnerUp?.headlinePerQtl ?? 0);
    const trap = headlineTrap(v);
    expect(trap?.optionId).toBe(far);
    expect(trap?.headlineAdvantagePerQtl).toBeCloseTo((v.runnerUp?.headlinePerQtl ?? 0) - v.winner.headlinePerQtl, 9);
    expect(trap?.netShortfallTotal).toBeCloseTo(v.winner.totalTakeHome - total(v, far), 6);
  });

  describe("the truck-hire flip point is where the answer really changes", () => {
    const f = flip(v, "vehicleRatePerKm");
    const at = (rate: number) => run("soybean", 50, {}, { vehicleRatePerKm: rate });

    it("is below today's rate, and the two mandis pay the same there", () => {
      expect(f.runnerUpWinsWhen).toBe("below");
      expect(f.thresholdValue).toBeLessThan(defaultCosts("soybean").vehicleRatePerKm);
      const tied = at(f.thresholdValue);
      expect(Math.abs(total(tied, near) - total(tied, far))).toBeLessThan(0.01);
    });

    it("hands the win to the far mandi just below it and back just above it", () => {
      expect(at(f.thresholdValue - 0.05).winner.optionId).toBe(far);
      expect(at(f.thresholdValue + 0.05).winner.optionId).toBe(near);
    });

    it("reports the far mandi's freight at that rate", () => {
      const farAtTie = at(f.thresholdValue).ranked.find((r) => r.optionId === far);
      expect(f.runnerUpFreightPerQtlAtThreshold).toBeCloseTo(farAtTie?.deductionsPerQtl.freight ?? Number.NaN, 6);
    });
  });

  it("names the smallest lot at which the far mandi wins", () => {
    const lot = flip(v, "quantityQtl").thresholdValue;
    expect(lot).toBeGreaterThan(50);
    expect(run("soybean", lot).winner.optionId).toBe(far);
    expect(run("soybean", lot - 1).winner.optionId).toBe(near);
  });

  it("flips to the far mandi when a full shared truck is pooled", () => {
    expect(run("soybean", 50, { sharedTruckPoolQtl: 100 }).winner.optionId).toBe(far);
  });

  describe("a local offer is judged against the best mandi's net", () => {
    it("sets the break-even offer at that net", () => {
      const check = run("soybean", 50, { localBuyerOfferPerQtl: 4150 }).localOfferCheck;
      expect(check?.breakEvenOfferPerQtl).toBeCloseTo(v.winner.netPerQtl, 9);
    });

    it("rejects an offer just under break-even and accepts one just over it", () => {
      const breakEven = v.winner.netPerQtl;
      expect(run("soybean", 50, { localBuyerOfferPerQtl: breakEven - 1 }).localOfferCheck?.isOfferBetter).toBe(false);
      expect(run("soybean", 50, { localBuyerOfferPerQtl: breakEven + 1 }).localOfferCheck?.isOfferBetter).toBe(true);
    });

    it("rejects the demo's ₹4,150 offer", () => {
      expect(run("soybean", 50, { localBuyerOfferPerQtl: 4150 }).localOfferCheck?.isOfferBetter).toBe(false);
    });
  });
});

describe("counter-example: the far mandi can be right", () => {
  it("50 qtl tur from Ausa is worth taking to Pune", () => {
    expect(run("tur", 50).winner.optionId).toBe("pune-apmc");
  });
});
