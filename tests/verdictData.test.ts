import { describe, expect, it } from "vitest";
import { buildVerdictFacts } from "@/ai/facts";
import { classifyFreshness, freshnessByMandi } from "@/data";
import { decide } from "@/engine";
import { optionDisplayName, UI_TEXT } from "@/i18n";
import { buyerRowErrors, EMPTY_BUYER, formFromScenario, toDecisionInput, type BuyerDraft } from "@/lib/formState";
import { DEFAULT_SCENARIO } from "@/lib/scenarios";
import { comparedQuotes, headlineTrap, referenceQuote } from "@/lib/verdictData";
import { DecisionInputSchema, LANGUAGES } from "@/schemas/domain";
import { BASE_INPUT, DISTANCES, LATUR, PUNE } from "./engine/fixtures";

const NOW = new Date("2026-12-09T06:00:00Z");

describe("one naming rule for screens and explanations", () => {
  const v = decide(
    {
      ...BASE_INPUT,
      localBuyerOfferPerQtl: 4000,
      buyerOffers: [{ name: "Patil & Sons", offerPerQtl: 4100 }, { offerPerQtl: 4050 }],
    },
    [PUNE, LATUR],
    DISTANCES,
  );
  const byId = (id: string) => {
    const r = v.ranked.find((o) => o.optionId === id);
    if (!r) throw new Error(id);
    return r;
  };

  it.each(LANGUAGES)("names every kind of option in %s", (lang) => {
    const t = UI_TEXT[lang];
    expect(optionDisplayName(byId("latur-apmc"), t)).toBe("Latur APMC");
    expect(optionDisplayName(byId("buyer-1"), t)).toBe("Patil & Sons");
    expect(optionDisplayName(byId("buyer-2"), t)).toBe(t.buyerN(2));
    expect(optionDisplayName(byId("local-buyer"), t)).toBe(t.localBuyer);
  });

  it.each(LANGUAGES)("explanation facts use the on-screen names in %s", (lang) => {
    const { facts } = buildVerdictFacts(v, lang, NOW);
    expect(facts.winner.name).toBe(optionDisplayName(v.winner, UI_TEXT[lang]));
    if (v.runnerUp) expect(facts.runnerUp?.name).toBe(optionDisplayName(v.runnerUp, UI_TEXT[lang]));
  });
});

describe("headline trap", () => {
  it("warns about a mandi that advertises more but pays less, not about a buyer's offer", () => {
    // Latur wins; Pune's modal price is higher, and a buyer offers more than Latur's modal but cuts a lot.
    const v = decide({ ...BASE_INPUT, buyerOffers: [{ offerPerQtl: 4600, deductionPerQtl: 500 }] }, [PUNE, LATUR], DISTANCES);
    expect(v.winner.optionId).toBe("latur-apmc");
    expect(v.traps.map((t) => t.optionId)).toEqual(expect.arrayContaining(["buyer-1", "pune-apmc"]));
    expect(headlineTrap(v)?.optionId).toBe("pune-apmc");
  });

  it("is absent when no higher-priced mandi loses", () => {
    const v = decide(BASE_INPUT, [LATUR], DISTANCES);
    expect(headlineTrap(v)).toBeUndefined();
  });
});

describe("the date an answer is 'as of'", () => {
  const OLD_UNRELATED = { ...PUNE, mandiId: "solapur-apmc", mandiName: "Solapur APMC", minPrice: 2900, modalPrice: 3000, asOfDate: "2026-11-01" };
  const distances = { ...DISTANCES, "solapur-apmc": 100 };

  it("is the oldest of the quotes actually compared, ignoring mandis far down the list", () => {
    const v = decide(BASE_INPUT, [{ ...PUNE, asOfDate: "2026-12-06" }, LATUR, OLD_UNRELATED], distances);
    expect(comparedQuotes(v).map((q) => q.mandiId).sort()).toEqual(["latur-apmc", "pune-apmc"]);
    expect(referenceQuote(v)?.asOfDate).toBe("2026-12-06");
  });

  it("falls back to every mandi when two buyers top the list", () => {
    const v = decide(
      { ...BASE_INPUT, buyerOffers: [{ offerPerQtl: 9000 }, { offerPerQtl: 8900 }] },
      [LATUR, OLD_UNRELATED],
      distances,
    );
    expect(v.winner.kind).toBe("local");
    expect(referenceQuote(v)?.asOfDate).toBe("2026-11-01");
  });

  it("is the date the explanation states and the freshness it reports", () => {
    const v = decide(BASE_INPUT, [{ ...PUNE, asOfDate: "2026-12-04" }, LATUR], DISTANCES);
    const { facts } = buildVerdictFacts(v, "en", NOW);
    const ref = referenceQuote(v);
    expect(ref?.mandiId).toBe("pune-apmc");
    expect(facts.data.ageDays).toBe(classifyFreshness("2026-12-04", NOW).ageDays);
    expect(facts.data.isStale).toBe(true);
  });

  it("freshnessByMandi classifies each quote with the shared rule", () => {
    const map = freshnessByMandi([LATUR, { ...PUNE, asOfDate: "2026-12-01" }], NOW);
    expect(map["latur-apmc"]).toEqual(classifyFreshness(LATUR.asOfDate, NOW));
    expect(map["pune-apmc"]?.level).toBe("STALE");
  });
});

describe("buyer rows: the form flags exactly what the API would reject", () => {
  const rows: BuyerDraft[] = [
    { ...EMPTY_BUYER, offer: "4,200" },
    { ...EMPTY_BUYER, offer: "4200", cuts: "4200" },
    { ...EMPTY_BUYER, offer: "abc" },
    { ...EMPTY_BUYER, name: "<b>", offer: "4100" },
    { ...EMPTY_BUYER, name: "Shinde", offer: "4100", cuts: "35", payment: "later" },
  ];

  it.each(rows)("agrees with the decision schema for %o", (row) => {
    const input = toDecisionInput({ ...formFromScenario(DEFAULT_SCENARIO), buyers: [row] }, BASE_INPUT.costs);
    const apiAccepts = DecisionInputSchema.safeParse(input).success;
    expect(buyerRowErrors(row).size === 0).toBe(apiAccepts);
  });

  it("ignores a blank row but flags one with a name and no price", () => {
    expect(buyerRowErrors(EMPTY_BUYER).size).toBe(0);
    expect([...buyerRowErrors({ ...EMPTY_BUYER, name: "Shinde" })]).toEqual(["offerPerQtl"]);
  });
});
