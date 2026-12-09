import { describe, expect, it } from "vitest";
import { detectLanguage, parseWithRules } from "@/ai";

describe("parseWithRules", () => {
  it("parses the English/Hinglish example from the brief", () => {
    expect(parseWithRules("50 quintal soybean Latur se, local offer 4150")).toEqual({
      commodity: "soybean",
      quantityQtl: 50,
      originText: "Latur",
      localBuyerOfferPerQtl: 4150,
      detectedLanguage: "en",
    });
  });

  it("parses Hindi with Devanagari digits", () => {
    expect(parseWithRules("मेरे पास ५० क्विंटल सोयाबीन है, औसा से, व्यापारी का भाव 4150 है")).toMatchObject({
      commodity: "soybean",
      quantityQtl: 50,
      originText: "Ausa",
      localBuyerOfferPerQtl: 4150,
      detectedLanguage: "hi",
    });
  });

  it("parses Marathi, including a moisture grade", () => {
    expect(parseWithRules("माझ्याकडे ३० क्विंटल कांदा आहे, निफाडहून आणलेला, थोडा ओलावा आहे")).toMatchObject({
      commodity: "onion",
      quantityQtl: 30,
      originText: "Niphad",
      qualityGrade: "AVERAGE",
      detectedLanguage: "mr",
    });
  });

  it("separates the shared-truck pool from the farmer's own lot", () => {
    expect(parseWithRules("40 qtl tur from Barshi, shared truck 100")).toMatchObject({
      commodity: "tur",
      quantityQtl: 40,
      sharedTruckPoolQtl: 100,
      originText: "Barshi",
    });
  });

  it("prefers the longer grade phrase", () => {
    expect(parseWithRules("below average cotton").qualityGrade).toBe("BELOW_AVERAGE");
  });

  it("takes a single bare number as the lot size", () => {
    expect(parseWithRules("soybean 50 ausa").quantityQtl).toBe(50);
  });

  it("returns nothing it was not told", () => {
    expect(parseWithRules("hello there")).toEqual({ detectedLanguage: "en" });
  });

  it("does not match a commodity inside another word", () => {
    expect(parseWithRules("1 kilogram of rice").commodity).toBeUndefined();
  });
});

describe("detectLanguage", () => {
  it.each([
    ["sell my soybean", "en"],
    ["मेरा प्याज कहाँ बेचूं", "hi"],
    ["माझा कांदा कुठे विकू", "mr"],
  ] as const)("%s → %s", (text, lang) => {
    expect(detectLanguage(text)).toBe(lang);
  });
});

describe("live demo sentences", () => {
  it("parse completely in every language, so the self-playing demo always fills the form", async () => {
    const { UI_TEXT } = await import("@/components/i18n");
    for (const lang of ["en", "hi", "mr"] as const) {
      expect(parseWithRules(UI_TEXT[lang].demoSentence), lang).toMatchObject({
        commodity: "soybean",
        quantityQtl: 50,
        originText: "Ausa",
        localBuyerOfferPerQtl: 4150,
        detectedLanguage: lang,
      });
    }
  });
});
