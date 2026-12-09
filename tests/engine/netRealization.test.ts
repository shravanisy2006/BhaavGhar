import { describe, expect, it } from "vitest";
import { computeOption, LOCAL_OPTION_ID } from "@/engine";
import { COSTS, LATUR, PUNE } from "./fixtures";

const input = { quantityQtl: 30, qualityGrade: "FAQ" as const, costs: COSTS };

describe("computeOption: mandi", () => {
  it("matches a hand-worked Latur calculation", () => {
    // sold = 30 × 0.995 = 29.85 qtl; gross = 4450 × 29.85 = 132,832.50
    // commission 2% = 2,656.65; cess 1% = 1,328.325; hamali = 750; freight = 1000 + 40×20 = 1,800
    // take-home = 132,832.50 − 2,656.65 − 1,328.325 − 750 − 1,800 = 126,297.525
    const r = computeOption({ kind: "mandi", quote: LATUR, distanceKm: 20 }, input);
    expect(r.totalTakeHome).toBeCloseTo(126_297.525, 6);
    expect(r.netPerQtl).toBeCloseTo(4_209.9175, 6);
    expect(r.freight?.farmerShare).toBe(1_800);
  });

  it("matches a hand-worked Pune calculation", () => {
    // gross = 4700 × 29.85 = 140,295; commission 2,805.90; cess 1,402.95; hamali 750; freight 11,400
    // take-home = 123,936.15
    const r = computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, input);
    expect(r.totalTakeHome).toBeCloseTo(123_936.15, 6);
  });

  it("itemizes deductions that add up exactly from headline to net", () => {
    for (const grade of ["FAQ", "AVERAGE", "BELOW_AVERAGE"] as const) {
      const r = computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, { ...input, qualityGrade: grade });
      const sum = Object.values(r.deductionsPerQtl).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(r.totalDeductionsPerQtl, 9);
      expect(r.headlinePerQtl - r.totalDeductionsPerQtl).toBeCloseTo(r.netPerQtl, 9);
      expect(r.netPerQtl * 30).toBeCloseTo(r.totalTakeHome, 6);
    }
  });

  it("shows a grade haircut only for below-FAQ lots", () => {
    const faq = computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, input);
    const avg = computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, { ...input, qualityGrade: "AVERAGE" });
    expect(faq.deductionsPerQtl.gradeAdjustment).toBe(0);
    expect(avg.deductionsPerQtl.gradeAdjustment).toBeCloseTo(4700 - (4400 + 0.6 * 300), 9);
    expect(avg.totalTakeHome).toBeLessThan(faq.totalTakeHome);
  });

  it("keeps provenance attached to the result", () => {
    const r = computeOption({ kind: "mandi", quote: LATUR, distanceKm: 20 }, input);
    expect(r.quote?.asOfDate).toBe("2026-12-08");
    expect(r.quote?.source).toBe("test fixture");
  });

  it("pooling a shared truck raises net realization", () => {
    const alone = computeOption({ kind: "mandi", quote: PUNE, distanceKm: 260 }, input);
    const pooled = computeOption(
      { kind: "mandi", quote: PUNE, distanceKm: 260 },
      { ...input, sharedTruckPoolQtl: 90 },
    );
    expect(pooled.totalTakeHome - alone.totalTakeHome).toBeCloseTo(11_400 - 3_800, 6);
  });
});

describe("computeOption: local buyer", () => {
  it("is the offer times quantity with no deductions", () => {
    const r = computeOption({ kind: "local", offerPerQtl: 4150 }, input);
    expect(r.optionId).toBe(LOCAL_OPTION_ID);
    expect(r.totalTakeHome).toBe(124_500);
    expect(r.netPerQtl).toBe(4150);
    expect(r.totalDeductionsPerQtl).toBe(0);
  });
});
