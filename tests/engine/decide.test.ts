import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { decide, LOCAL_OPTION_ID, NoMarketOptionsError } from "@/engine";
import { BASE_INPUT, DISTANCES, LATUR, NASHIK_ONION, PUNE } from "./fixtures";

describe("decide: the trap reveal", () => {
  const verdict = decide(BASE_INPUT, [PUNE, LATUR], DISTANCES);

  it("picks the nearer mandi even though the farther one shows a higher price", () => {
    expect(verdict.winner.optionId).toBe("latur-apmc");
    expect(verdict.runnerUp?.optionId).toBe("pune-apmc");
  });

  it("reports the margin over the runner-up", () => {
    // 126,297.525 − 123,936.15 = 2,361.375
    expect(verdict.marginVsRunnerUp?.total).toBeCloseTo(2_361.375, 6);
    expect(verdict.marginVsRunnerUp?.perQtl).toBeCloseTo(78.7125, 6);
  });

  it("flags the higher-headline mandi as a trap", () => {
    expect(verdict.traps).toHaveLength(1);
    const trap = verdict.traps[0];
    expect(trap?.optionId).toBe("pune-apmc");
    expect(trap?.headlineAdvantagePerQtl).toBe(250);
    expect(trap?.netShortfallTotal).toBeCloseTo(2_361.375, 6);
  });

  it("ranks every option best first", () => {
    const totals = verdict.ranked.map((r) => r.totalTakeHome);
    expect([...totals].sort((a, b) => b - a)).toEqual(totals);
  });
});

describe("decide: local buyer counter-check", () => {
  it("says to reject a farm-gate offer below the best mandi's net", () => {
    const v = decide({ ...BASE_INPUT, localBuyerOfferPerQtl: 4150 }, [PUNE, LATUR], DISTANCES);
    expect(v.winner.optionId).toBe("latur-apmc");
    expect(v.runnerUp?.optionId).toBe(LOCAL_OPTION_ID);
    expect(v.localOfferCheck?.isOfferBetter).toBe(false);
    expect(v.localOfferCheck?.breakEvenOfferPerQtl).toBeCloseTo(4_209.9175, 6);
    // 124,500 − 126,297.525
    expect(v.localOfferCheck?.differenceTotal).toBeCloseTo(-1_797.525, 6);
  });

  it("says to accept an offer above the best mandi's net, and both mandis become traps", () => {
    const v = decide({ ...BASE_INPUT, localBuyerOfferPerQtl: 4300 }, [PUNE, LATUR], DISTANCES);
    expect(v.winner.optionId).toBe(LOCAL_OPTION_ID);
    expect(v.localOfferCheck?.isOfferBetter).toBe(true);
    expect(v.traps.map((t) => t.optionId).sort()).toEqual(["latur-apmc", "pune-apmc"]);
  });
});

describe("decide: shared truck", () => {
  it("pooling into one 90-qtl truck flips the verdict to the farther mandi", () => {
    // Pune freight share 11,400 × 30/90 = 3,800; Latur 1,800 × 30/90 = 600
    const v = decide({ ...BASE_INPUT, sharedTruckPoolQtl: 90 }, [PUNE, LATUR], DISTANCES);
    expect(v.winner.optionId).toBe("pune-apmc");
    expect(v.winner.totalTakeHome).toBeCloseTo(131_536.15, 6);
    expect(v.traps).toHaveLength(0);
  });
});

describe("decide: data handling", () => {
  it("excludes quotes for another commodity or with no known distance", () => {
    const unknown = { ...LATUR, mandiId: "solapur-apmc", mandiName: "Solapur APMC" };
    const v = decide(BASE_INPUT, [LATUR, NASHIK_ONION, unknown], DISTANCES);
    expect(v.excluded).toEqual([
      { mandiId: "nashik-apmc", reason: "COMMODITY_MISMATCH" },
      { mandiId: "solapur-apmc", reason: "NO_DISTANCE" },
    ]);
    expect(v.ranked).toHaveLength(1);
  });

  it("returns no runner-up or flip points when there is only one option", () => {
    const v = decide(BASE_INPUT, [LATUR], DISTANCES);
    expect(v.runnerUp).toBeUndefined();
    expect(v.marginVsRunnerUp).toBeUndefined();
    expect(v.flipPoints).toEqual([]);
  });

  it("throws a clear error when nothing can be evaluated", () => {
    expect(() => decide(BASE_INPUT, [], DISTANCES)).toThrow(NoMarketOptionsError);
  });

  it("validates its input, so untrusted data cannot reach the arithmetic", () => {
    expect(() => decide({ ...BASE_INPUT, quantityQtl: -5 }, [LATUR], DISTANCES)).toThrow(ZodError);
    const badQuote = { ...LATUR, minPrice: 9_999 };
    expect(() => decide(BASE_INPUT, [badQuote], DISTANCES)).toThrow(ZodError);
  });

  it("breaks exact ties deterministically (nearer first, then by id)", () => {
    const twinA = { ...LATUR, mandiId: "a-mandi", mandiName: "A" };
    const twinB = { ...LATUR, mandiId: "b-mandi", mandiName: "B" };
    const v1 = decide(BASE_INPUT, [twinB, twinA], { "a-mandi": 20, "b-mandi": 20 });
    const v2 = decide(BASE_INPUT, [twinA, twinB], { "a-mandi": 20, "b-mandi": 20 });
    expect(v1.winner.optionId).toBe("a-mandi");
    expect(v2.winner.optionId).toBe("a-mandi");
  });

  it("is pure: the same inputs give the same verdict", () => {
    expect(decide(BASE_INPUT, [PUNE, LATUR], DISTANCES)).toEqual(decide(BASE_INPUT, [PUNE, LATUR], DISTANCES));
  });
});
