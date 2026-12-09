import { describe, expect, it } from "vitest";
import { defaultCosts, getOrigin, snapshotQuotes } from "@/data";
import { decide } from "@/engine";
import { flipProximity, primaryFlip } from "@/lib/flipGauge";
import { SCENARIOS } from "@/lib/scenarios";
import { buildWaterfall } from "@/lib/waterfall";
import { DecisionInputSchema } from "@/schemas/domain";

function runScenario(s: (typeof SCENARIOS)[number]) {
  const origin = getOrigin(s.originId);
  if (!origin) throw new Error(`unknown origin ${s.originId}`);
  const input = DecisionInputSchema.parse({
    commodity: s.commodity,
    quantityQtl: s.quantityQtl,
    originId: s.originId,
    qualityGrade: s.grade,
    localBuyerOfferPerQtl: s.localOfferPerQtl,
    sharedTruckPoolQtl: s.sharedTruckPoolQtl,
    costs: defaultCosts(s.commodity),
    fitVehicle: true, // as the app does
  });
  return decide(input, snapshotQuotes(s.commodity), origin.distancesKm);
}

describe("demo scenario pills", () => {
  it("are all valid inputs for the engine", () => {
    for (const s of SCENARIOS) expect(() => runScenario(s), s.id).not.toThrow();
  });

  it("each tells the story its pill promises", () => {
    const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, runScenario(s)]));
    expect(byId["headline-trap"]?.traps[0]?.optionId).toBe("pune-apmc");
    expect(byId["local-offer"]?.localOfferCheck?.isOfferBetter).toBe(false);
    expect(byId["shared-truck"]?.winner.optionId).toBe("pune-apmc");
    expect(byId["far-wins"]?.winner.optionId).toBe("pune-apmc");
    expect(byId["moist-onion"]?.winner.deductionsPerQtl.gradeAdjustment).toBeGreaterThan(0);
  });
});

describe("buildWaterfall", () => {
  const verdict = runScenario(SCENARIOS[0] as (typeof SCENARIOS)[number]);

  it("starts at the advertised price and ends exactly on the engine's net", () => {
    for (const option of verdict.ranked) {
      const steps = buildWaterfall(option);
      expect(steps[0]).toMatchObject({ key: "headline", to: option.headlinePerQtl });
      expect(steps.at(-1)).toMatchObject({ key: "net", to: option.netPerQtl });
    }
  });

  it("chains deductions downwards from the headline, largest first", () => {
    const pune = verdict.ranked.find((r) => r.optionId === "pune-apmc");
    if (!pune) throw new Error("expected Pune");
    const deductions = buildWaterfall(pune).filter((s) => s.kind === "deduction");
    expect(deductions[0]?.key).toBe("freight");
    for (const s of deductions) expect(s.to - s.from).toBeCloseTo(s.amount, 9);
    for (let i = 1; i < deductions.length; i += 1) {
      expect(deductions[i]?.to).toBeCloseTo(deductions[i - 1]?.from ?? Number.NaN, 9);
    }
  });

  it("shows a local offer as a straight headline-to-net bar", () => {
    const local = runScenario(SCENARIOS[1] as (typeof SCENARIOS)[number]).ranked.find((r) => r.kind === "local");
    if (!local) throw new Error("expected a local option");
    expect(buildWaterfall(local).map((s) => s.key)).toEqual(["headline", "net"]);
  });
});

describe("flip gauge", () => {
  it("picks the freight flip first for the hero callout", () => {
    expect(primaryFlip(runScenario(SCENARIOS[0] as (typeof SCENARIOS)[number]))?.parameter).toBe("vehicleRatePerKm");
  });

  it("places the marker on the slider and detects proximity", () => {
    const range = { min: 10, max: 100 };
    expect(flipProximity({ currentValue: 40, thresholdValue: 31.13 }, range)).toMatchObject({ isNear: false });
    expect(flipProximity({ currentValue: 34, thresholdValue: 31.13 }, range)).toMatchObject({ isNear: true });
    expect(flipProximity({ currentValue: 40, thresholdValue: 55 }, range)?.markerPct).toBeCloseTo(50, 9);
  });

  it("hides the marker when the flip is outside the slider's range", () => {
    expect(flipProximity({ currentValue: 40, thresholdValue: 129 }, { min: 10, max: 100 })).toBeUndefined();
  });
});
