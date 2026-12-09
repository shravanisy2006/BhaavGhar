import { describe, expect, it } from "vitest";
import { defaultCosts, getOrigin, snapshotQuotes } from "@/data";
import { decide, type FlipPoint } from "@/engine";

/**
 * Locks in the stories the demo tells with the bundled snapshot and default costs,
 * so an edit to the data cannot silently break the demo.
 */
function run(commodity: "soybean" | "tur", originId: string, quantityQtl: number, extra = {}) {
  const origin = getOrigin(originId);
  if (!origin) throw new Error(`unknown origin ${originId}`);
  return decide(
    { commodity, quantityQtl, originId, qualityGrade: "FAQ", costs: defaultCosts(commodity), ...extra },
    snapshotQuotes(commodity),
    origin.distancesKm,
  );
}

const flip = (flips: readonly FlipPoint[], p: FlipPoint["parameter"]) => flips.find((f) => f.parameter === p);

describe("hero demo: 50 qtl soybean from Ausa", () => {
  const v = run("soybean", "ausa", 50);

  it("recommends Latur and exposes Pune's higher price as a trap", () => {
    expect(v.winner.optionId).toBe("latur-apmc");
    expect(v.runnerUp?.optionId).toBe("pune-apmc");
    const pune = v.traps.find((t) => t.optionId === "pune-apmc");
    expect(pune?.headlineAdvantagePerQtl).toBe(200);
    expect(pune?.netShortfallTotal).toBeCloseTo(2_748.5, 6);
  });

  it("explains when Pune would win: cheaper freight or a bigger lot", () => {
    // Pune is 310 km farther: 40 − 2,748.5 / 310 = 31.13 ₹/km (about ₹225/qtl of Pune freight)
    const freight = flip(v.flipPoints, "vehicleRatePerKm");
    expect(freight?.thresholdValue).toBeCloseTo(31.1339, 4);
    expect(freight?.runnerUpFreightPerQtlAtThreshold).toBeCloseTo(225.48, 2);
    expect(flip(v.flipPoints, "quantityQtl")?.thresholdValue).toBe(65);
  });

  it("flips to Pune when a full shared truck is pooled", () => {
    expect(run("soybean", "ausa", 50, { sharedTruckPoolQtl: 100 }).winner.optionId).toBe("pune-apmc");
  });

  it("rejects a ₹4,150 local offer as below the best mandi's net", () => {
    const withOffer = run("soybean", "ausa", 50, { localBuyerOfferPerQtl: 4150 });
    expect(withOffer.localOfferCheck?.isOfferBetter).toBe(false);
    expect(withOffer.localOfferCheck?.breakEvenOfferPerQtl).toBeGreaterThan(4150);
  });
});

describe("counter-example: the far mandi can be right", () => {
  it("50 qtl tur from Ausa is worth taking to Pune", () => {
    expect(run("tur", "ausa", 50).winner.optionId).toBe("pune-apmc");
  });
});
