import { describe, expect, it } from "vitest";
import { buildVerdictFacts, explainVerdict, templateExplanation, ungroundedNumbers } from "@/ai";
import { LANGUAGES } from "@/schemas/domain";
import { fakeGenerator, heroVerdict, NOW } from "./helpers";

describe("verdict facts", () => {
  it("carries only pre-formatted values from the engine", () => {
    const { facts } = buildVerdictFacts(heroVerdict({ localBuyerOfferPerQtl: 4150 }), "en", NOW);
    expect(facts.winner).toMatchObject({ name: "Latur APMC", netPerQtl: "₹4,234", isLocalOffer: false });
    expect(facts.trap).toMatchObject({ name: "Pune APMC (Gultekdi)", headlineAdvantagePerQtl: "₹200" });
    expect(facts.localOffer).toMatchObject({ offerPerQtl: "₹4,150", isBetter: false });
    expect(facts.data).toMatchObject({ asOfDate: "7 Dec 2026", isIllustrative: true, isStale: false });
  });
});

describe("template explanations", () => {
  const scenarios = [
    heroVerdict(),
    heroVerdict({ localBuyerOfferPerQtl: 4150 }),
    heroVerdict({ localBuyerOfferPerQtl: 4400 }),
    heroVerdict({ sharedTruckPoolQtl: 100 }),
    heroVerdict({}, "tur"),
    heroVerdict({}, "onion", "niphad"),
  ];

  it("never contains a number that is not in the facts, in any language", () => {
    for (const verdict of scenarios) {
      for (const lang of LANGUAGES) {
        const { facts, allowedNumbers } = buildVerdictFacts(verdict, lang, NOW);
        const e = templateExplanation(facts);
        const text = [e.headline, ...e.points, e.caution].join(" ");
        expect(ungroundedNumbers(text, allowedNumbers), `${verdict.winner.optionId}/${lang}: ${text}`).toEqual([]);
      }
    }
  });

  it("tells the trap story in English", () => {
    const e = templateExplanation(buildVerdictFacts(heroVerdict(), "en", NOW).facts);
    expect(e.headline).toContain("Sell at Latur APMC");
    expect(e.points.join(" ")).toContain("Pune APMC (Gultekdi) shows ₹200/qtl more");
    expect(e.points.join(" ")).toContain("₹31.1/km");
  });

  it("writes Hindi and Marathi", () => {
    expect(templateExplanation(buildVerdictFacts(heroVerdict(), "hi", NOW).facts).headline).toContain("में बेचें");
    expect(templateExplanation(buildVerdictFacts(heroVerdict(), "mr", NOW).facts).headline).toContain("येथे विका");
  });

  it("recommends a better local offer", () => {
    const e = templateExplanation(buildVerdictFacts(heroVerdict({ localBuyerOfferPerQtl: 4400 }), "en", NOW).facts);
    expect(e.headline).toMatch(/^Sell to Local buyer/);
  });

  it("names the farmer's own buyer in the explanation, as on screen", () => {
    const facts = buildVerdictFacts(heroVerdict({ buyerOffers: [{ name: "Shinde Traders", offerPerQtl: 4000 }] }), "en", NOW).facts;
    expect(facts.localOffer?.buyerName).toBe("Shinde Traders");
    expect(templateExplanation(facts).points.join(" ")).toMatch(/Shinde Traders's offer of ₹4,000\/qtl pays .* less/);
  });

  it("warns when prices are stale and labels demo data", () => {
    const later = new Date("2026-12-20T04:30:00Z");
    const e = templateExplanation(buildVerdictFacts(heroVerdict(), "en", later).facts);
    expect(e.caution).toMatch(/13 days old/);
    expect(e.caution).toMatch(/demo snapshot, illustrative/);
  });
});

describe("explainVerdict with Gemini", () => {
  const verdict = heroVerdict({ localBuyerOfferPerQtl: 4150 });

  it("uses Gemini's wording when every number is grounded, and keeps our caution", async () => {
    const { generator, calls } = fakeGenerator(
      JSON.stringify({
        headline: "Latur APMC is your best bet: about ₹4,234 per quintal.",
        points: ["Pune APMC (Gultekdi) looks ₹200 higher, but the long trip eats it.", "Don't accept less than ₹4,234 locally."],
      }),
    );
    const r = await explainVerdict(verdict, "en", NOW, generator);
    expect(r.method).toBe("gemini");
    expect(r.explanation.headline).toContain("Latur APMC is your best bet");
    expect(r.explanation.caution).toMatch(/estimates/);
    expect(calls[0]?.user).toContain('"netPerQtl": "₹4,234"');
    expect(calls[0]?.system).toMatch(/Never calculate/);
  });

  it("rejects an explanation containing an invented number", async () => {
    const { generator } = fakeGenerator(
      JSON.stringify({ headline: "Sell at Latur APMC for ₹4,500/qtl.", points: ["Prices will rise 10% next week."] }),
    );
    const r = await explainVerdict(verdict, "en", NOW, generator);
    expect(r).toMatchObject({ method: "rules", rejectedReason: "UNGROUNDED_NUMBERS" });
    expect(r.explanation.headline).toContain("₹4,234");
  });

  it("catches invented numbers written in Devanagari digits", async () => {
    const { generator } = fakeGenerator(JSON.stringify({ headline: "लातूर में ₹४,५०० मिलेंगे", points: ["ठीक है"] }));
    expect((await explainVerdict(verdict, "hi", NOW, generator)).rejectedReason).toBe("UNGROUNDED_NUMBERS");
  });

  it("rejects malformed or extra-field output", async () => {
    const bad = [
      "not json",
      JSON.stringify({ headline: "ok" }),
      JSON.stringify({ headline: "ok", points: ["a"], caution: "AI-written caution" }),
    ];
    for (const reply of bad) {
      expect((await explainVerdict(verdict, "en", NOW, fakeGenerator(reply).generator)).rejectedReason).toBe("INVALID_OUTPUT");
    }
  });

  it("falls back to the template when the model errors", async () => {
    const r = await explainVerdict(verdict, "mr", NOW, fakeGenerator(new Error("quota")).generator);
    expect(r).toMatchObject({ method: "rules", rejectedReason: "MODEL_ERROR" });
    expect(r.explanation.headline).toContain("येथे विका");
  });
});
