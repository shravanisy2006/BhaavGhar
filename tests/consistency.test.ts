import { describe, expect, it } from "vitest";
import { COST_LIMITS, LIMITS, UI } from "@/config";
import { DEFAULT_COSTS, ORIGINS, snapshotQuotes } from "@/data";
import { decide } from "@/engine";
import { CONTINUOUS_FLIP_RANGES } from "@/engine/flipPoint";
import { UI_TEXT } from "@/i18n";
import { COMMODITIES, CostAssumptionsSchema, DecisionInputSchema, type CostAssumptions } from "@/schemas/domain";

/** Values that live in one place must agree everywhere they are used. */
describe("limits stay consistent across layers", () => {
  const costs = DEFAULT_COSTS.soybean;
  const parses = (patch: Partial<CostAssumptions>) => CostAssumptionsSchema.safeParse({ ...costs, ...patch }).success;

  it("the schema accepts each cost limit's edges and rejects just past them", () => {
    for (const [key, [min, max]] of Object.entries(COST_LIMITS)) {
      expect(parses({ [key]: min }), `${key} min`).toBe(true);
      expect(parses({ [key]: max }), `${key} max`).toBe(true);
      expect(parses({ [key]: max + 0.01 }), `${key} above max`).toBe(false);
      expect(parses({ [key]: min - 0.01 }), `${key} below min`).toBe(false);
    }
  });

  it("flip points are searched across exactly the range the schema allows", () => {
    for (const [key, range] of Object.entries(CONTINUOUS_FLIP_RANGES)) {
      expect(range, key).toEqual(COST_LIMITS[key as keyof typeof COST_LIMITS]);
    }
  });

  it("every slider can only produce values the schema accepts", () => {
    const { sliders } = UI;
    for (const key of ["vehicleRatePerKm", "hamaliPerQtl", "tripFixedCost", "vehicleCapacityQtl", "transitShrinkagePct"] as const) {
      const [min, max] = COST_LIMITS[key];
      expect(sliders[key].min, key).toBeGreaterThanOrEqual(min);
      expect(sliders[key].max, key).toBeLessThanOrEqual(max);
    }
    expect(sliders.commissionCessPct.max).toBeLessThanOrEqual(COST_LIMITS.commissionPct[1] + COST_LIMITS.mandiCessPct[1]);
    expect(sliders.waitingChargePerVehicle.max).toBeLessThanOrEqual(LIMITS.maxWaitingChargePerVehicle);
  });

  it("every crop's default costs sit inside the slider ranges, so the sliders can show them", () => {
    for (const c of COMMODITIES) {
      const d = DEFAULT_COSTS[c];
      for (const key of ["vehicleRatePerKm", "hamaliPerQtl", "tripFixedCost", "vehicleCapacityQtl", "transitShrinkagePct"] as const) {
        expect(d[key], `${c} ${key}`).toBeGreaterThanOrEqual(UI.sliders[key].min);
        expect(d[key], `${c} ${key}`).toBeLessThanOrEqual(UI.sliders[key].max);
      }
    }
  });

  it("quick quantity buttons are all valid lot sizes", () => {
    for (const q of UI.quickQuantities) {
      const r = DecisionInputSchema.safeParse({ commodity: "soybean", quantityQtl: q, originId: "ausa", qualityGrade: "FAQ", costs });
      expect(r.success, String(q)).toBe(true);
    }
  });

  it("the free-text box and the sanitizer share one length limit", () => {
    expect(UI_TEXT.en.inputPlaceholder.length).toBeLessThanOrEqual(LIMITS.maxUserTextLength);
    for (const lang of ["en", "hi", "mr"] as const) {
      expect(UI_TEXT[lang].demoSentence.length, lang).toBeLessThanOrEqual(LIMITS.maxUserTextLength);
    }
  });
});

describe("translations", () => {
  it("every language defines the same text keys", () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(UI_TEXT.hi)).toEqual(keys(UI_TEXT.en));
    expect(keys(UI_TEXT.mr)).toEqual(keys(UI_TEXT.en));
  });
});

describe("bundled data supports a full answer everywhere", () => {
  it("every crop from every village gets a winner and a runner-up, with no mandi dropped", () => {
    for (const c of COMMODITIES) {
      for (const o of ORIGINS) {
        const v = decide(
          { commodity: c, quantityQtl: 50, originId: o.id, qualityGrade: "FAQ", costs: DEFAULT_COSTS[c] },
          snapshotQuotes(c),
          o.distancesKm,
        );
        expect(v.runnerUp, `${c} from ${o.id}`).toBeDefined();
        expect(v.excluded, `${c} from ${o.id}`).toEqual([]);
      }
    }
  });
});
