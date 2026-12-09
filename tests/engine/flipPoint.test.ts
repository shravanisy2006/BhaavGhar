import { describe, expect, it } from "vitest";
import { computeOption, decide, type FlipPoint, type FlipParameter } from "@/engine";
import { DecisionInputSchema } from "@/schemas/domain";
import { BASE_INPUT, DISTANCES, LATUR, PUNE } from "./fixtures";

function find(flips: readonly FlipPoint[], parameter: FlipParameter, side?: "below" | "above") {
  return flips.find((f) => f.parameter === parameter && (side === undefined || f.runnerUpWinsWhen === side));
}

describe("flip points: Latur vs Pune (30 qtl)", () => {
  const verdict = decide(BASE_INPUT, [PUNE, LATUR], DISTANCES);
  const flips = verdict.flipPoints;

  it("finds the exact freight rate below which Pune would win", () => {
    // Margin grows by 240 ₹ per ₹/km (Pune is 240 km farther): 40 − 2,361.375/240 = 30.1609375
    const flip = find(flips, "vehicleRatePerKm");
    expect(flip?.kind).toBe("continuous");
    expect(flip?.runnerUpWinsWhen).toBe("below");
    expect(flip?.thresholdValue).toBeCloseTo(30.160_937_5, 9);
    // Pune freight at that rate: (1000 + 30.1609375 × 260) / 30
    expect(flip?.runnerUpFreightPerQtlAtThreshold).toBeCloseTo((1000 + 30.160_937_5 * 260) / 30, 6);
  });

  it("verifies the freight flip by recomputing both sides of it", () => {
    const flip = find(flips, "vehicleRatePerKm");
    if (!flip) throw new Error("expected a freight flip");
    const base = DecisionInputSchema.parse(BASE_INPUT);
    const at = (rate: number) => {
      const input = { ...base, costs: { ...base.costs, vehicleRatePerKm: rate } };
      return (
        computeOption({ kind: "mandi", quote: LATUR, distanceKm: 20 }, input).totalTakeHome -
        computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, input).totalTakeHome
      );
    };
    expect(at(flip.thresholdValue)).toBeCloseTo(0, 6);
    expect(at(flip.thresholdValue - 0.01)).toBeLessThan(0);
    expect(at(flip.thresholdValue + 0.01)).toBeGreaterThan(0);
  });

  it("finds the lot size at which Pune starts paying more", () => {
    // Pune earns 241.2875 ₹/qtl more before freight; its extra freight is 9,600 ÷ lot.
    // 9,600 ÷ 241.2875 = 39.79, so the first whole quintal where Pune wins is 40.
    const flip = find(flips, "quantityQtl", "above");
    expect(flip).toMatchObject({ kind: "discrete", thresholdValue: 40, currentValue: 30 });
    const at39 = decide({ ...BASE_INPUT, quantityQtl: 39 }, [PUNE, LATUR], DISTANCES);
    const at40 = decide({ ...BASE_INPUT, quantityQtl: 40 }, [PUNE, LATUR], DISTANCES);
    expect(at39.winner.optionId).toBe("latur-apmc");
    expect(at40.winner.optionId).toBe("pune-apmc");
  });

  it("finds the shared-truck pool size that flips the verdict", () => {
    expect(find(flips, "sharedTruckPoolQtl", "above")?.thresholdValue).toBe(40);
  });

  it("reports no flip for costs both mandis pay equally", () => {
    expect(find(flips, "hamaliPerQtl")).toBeUndefined();
    expect(find(flips, "tripFixedCost")).toBeUndefined();
  });

  it("reports no flip when no value in the allowed range changes the winner", () => {
    // Even at 0% commission, cess or shrinkage, Latur stays ahead.
    expect(find(flips, "commissionPct")).toBeUndefined();
    expect(find(flips, "mandiCessPct")).toBeUndefined();
    expect(find(flips, "transitShrinkagePct")).toBeUndefined();
    expect(find(flips, "quantityQtl", "below")).toBeUndefined();
  });
});

describe("flip points: mandi vs local offer", () => {
  const verdict = decide({ ...BASE_INPUT, localBuyerOfferPerQtl: 4150 }, [PUNE, LATUR], DISTANCES);

  it("finds the freight rate above which the local offer would win", () => {
    // Latur leads by 1,797.525; each ₹/km adds 20 ₹ of freight: 40 + 1,797.525/20 = 129.87625
    const flip = find(verdict.flipPoints, "vehicleRatePerKm");
    expect(flip?.runnerUpWinsWhen).toBe("above");
    expect(flip?.thresholdValue).toBeCloseTo(129.876_25, 9);
    expect(flip?.runnerUpFreightPerQtlAtThreshold).toBeUndefined();
  });

  it("finds the hamali rate above which the local offer would win", () => {
    // Only the mandi trip pays hamali: 25 + 1,797.525/30 = 84.9175
    const flip = find(verdict.flipPoints, "hamaliPerQtl");
    expect(flip?.runnerUpWinsWhen).toBe("above");
    expect(flip?.thresholdValue).toBeCloseTo(84.9175, 9);
  });
});
