import { describe, expect, it } from "vitest";
import { buildVerdictFacts, templateExplanation } from "@/ai";
import { buildShareText, whatsappShareUrl } from "@/lib/shareText";
import { heroVerdict, NOW } from "./ai/helpers";

describe("WhatsApp share text", () => {
  const explanation = templateExplanation(buildVerdictFacts(heroVerdict({ localBuyerOfferPerQtl: 4150 }), "en", NOW).facts);
  const text = buildShareText(explanation, { title: "BhaavGhar · 50 qtl soybean · Ausa" });

  it("leads with the verdict and keeps every point", () => {
    expect(text.split("\n")[0]).toBe("*BhaavGhar · 50 qtl soybean · Ausa*");
    expect(text).toContain(`✅ ${explanation.headline}`);
    for (const p of explanation.points) expect(text).toContain(`• ${p}`);
  });

  it("always carries the date stamp and estimate disclaimer", () => {
    expect(text).toContain("7 Dec 2026");
    expect(text).toMatch(/estimates/i);
    expect(text).toMatch(/illustrative/);
  });

  it("builds a safely encoded wa.me link", () => {
    const url = new URL(whatsappShareUrl(text));
    expect(url.origin).toBe("https://wa.me");
    expect(url.searchParams.get("text")).toBe(text);
  });
});
