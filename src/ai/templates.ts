import { z } from "zod";
import { EXPLANATION } from "@/config";
import type { Language } from "@/schemas/domain";
import type { VerdictFacts } from "./facts";

export const ExplanationSchema = z
  .object({
    headline: z.string().trim().min(1).max(EXPLANATION.maxHeadlineLength),
    points: z.array(z.string().trim().min(1).max(EXPLANATION.maxPointLength)).min(1).max(EXPLANATION.maxPoints),
    caution: z.string().trim().min(1).max(EXPLANATION.maxCautionLength),
  })
  .strict();
export type Explanation = z.infer<typeof ExplanationSchema>;

type Phrases = {
  headlineMandi: (f: VerdictFacts) => string;
  headlineLocal: (f: VerdictFacts) => string;
  trap: (t: NonNullable<VerdictFacts["trap"]>) => string;
  beatsRunnerUp: (f: VerdictFacts, r: NonNullable<VerdictFacts["runnerUp"]>) => string;
  localWorse: (l: NonNullable<VerdictFacts["localOffer"]>) => string;
  localBetter: (l: NonNullable<VerdictFacts["localOffer"]>) => string;
  freightBelow: (runner: string, fl: NonNullable<VerdictFacts["freightFlip"]>) => string;
  freightAbove: (runner: string, fl: NonNullable<VerdictFacts["freightFlip"]>) => string;
  lotSize: (runner: string, qtl: string) => string;
  gradeEstimated: string;
  caution: (f: VerdictFacts) => string;
};

const PHRASES: Readonly<Record<Language, Phrases>> = {
  en: {
    headlineMandi: (f) => `Sell at ${f.winner.name}: estimated ${f.winner.netPerQtl}/qtl, about ${f.winner.total} in hand.`,
    headlineLocal: (f) => `Sell to ${f.winner.name}: ${f.winner.netPerQtl}/qtl, about ${f.winner.total} in hand.`,
    trap: (t) =>
      `${t.name} shows ${t.headlineAdvantagePerQtl}/qtl more, but after freight, hamali and fees you would take home ${t.shortfallTotal} less.`,
    beatsRunnerUp: (f, r) => `${f.winner.name} pays ${r.marginTotal} more on this lot than ${r.name}.`,
    localWorse: (l) =>
      `${l.buyerName}'s offer of ${l.offerPerQtl}/qtl pays ${l.differenceTotal} less. Ask for at least ${l.breakEvenPerQtl}/qtl to match ${l.mandiName}.`,
    localBetter: (l) => `${l.buyerName}'s offer of ${l.offerPerQtl}/qtl beats ${l.mandiName} by ${l.differenceTotal}, with no trip to the mandi.`,
    freightBelow: (r, fl) =>
      `${r} would only win if truck hire drops below ${fl.ratePerKm}/km${fl.runnerUpFreightPerQtl ? ` (about ${fl.runnerUpFreightPerQtl}/qtl freight to ${r})` : ""}.`,
    freightAbove: (r, fl) => `${r} would win if truck hire rises above ${fl.ratePerKm}/km.`,
    lotSize: (r, q) => `With ${q} qtl or more (your own lot or a shared truck), ${r} would pay more.`,
    gradeEstimated: "Quality grade is your own estimate. If the buyer grades it lower on the day, the price will be lower.",
    caution: (f) =>
      `These are estimates from reference prices dated ${f.data.asOfDate}${f.data.isStale ? `, which are ${f.data.ageDays} days old` : ""}${f.data.isIllustrative ? " (demo snapshot, illustrative)" : ""}. Actual prices depend on the day's arrivals and your lot's quality.`,
  },
  hi: {
    headlineMandi: (f) => `${f.winner.name} में बेचें: अनुमानित ${f.winner.netPerQtl}/क्विंटल, कुल लगभग ${f.winner.total} हाथ में।`,
    headlineLocal: (f) => `${f.winner.name} को बेचें: ${f.winner.netPerQtl}/क्विंटल, कुल लगभग ${f.winner.total} हाथ में।`,
    trap: (t) =>
      `${t.name} में भाव ${t.headlineAdvantagePerQtl}/क्विंटल ज़्यादा दिखता है, लेकिन भाड़ा, हमाली और शुल्क के बाद आपको ${t.shortfallTotal} कम मिलेगा।`,
    beatsRunnerUp: (f, r) => `इस माल पर ${f.winner.name} में ${r.name} से ${r.marginTotal} ज़्यादा मिलता है।`,
    localWorse: (l) =>
      `${l.buyerName} — ${l.offerPerQtl}/क्विंटल का ऑफ़र ${l.differenceTotal} कम है। ${l.mandiName} के बराबर होने के लिए कम से कम ${l.breakEvenPerQtl}/क्विंटल माँगें।`,
    localBetter: (l) => `${l.buyerName} — ${l.offerPerQtl}/क्विंटल का ऑफ़र ${l.mandiName} से ${l.differenceTotal} बेहतर है, और मंडी जाने की ज़रूरत नहीं।`,
    freightBelow: (r, fl) =>
      `${r} तभी बेहतर होगा जब ट्रक का भाड़ा ${fl.ratePerKm}/किमी से कम हो${fl.runnerUpFreightPerQtl ? ` (${r} तक लगभग ${fl.runnerUpFreightPerQtl}/क्विंटल भाड़ा)` : ""}।`,
    freightAbove: (r, fl) => `अगर ट्रक का भाड़ा ${fl.ratePerKm}/किमी से ज़्यादा हो जाए, तो ${r} बेहतर होगा।`,
    lotSize: (r, q) => `${q} क्विंटल या उससे ज़्यादा माल हो (अपना या साझा ट्रक में), तो ${r} में ज़्यादा मिलेगा।`,
    gradeEstimated: "माल की गुणवत्ता आपका अपना अनुमान है। अगर खरीदार उस दिन कम ग्रेड दे, तो भाव कम मिलेगा।",
    caution: (f) =>
      `ये अनुमान हैं, ${f.data.asOfDate} के संदर्भ भावों पर आधारित${f.data.isStale ? `, जो ${f.data.ageDays} दिन पुराने हैं` : ""}${f.data.isIllustrative ? " (डेमो डेटा, उदाहरण के लिए)" : ""}। असली भाव उस दिन की आवक और आपके माल की गुणवत्ता पर निर्भर करता है।`,
  },
  mr: {
    headlineMandi: (f) => `${f.winner.name} येथे विका: अंदाजे ${f.winner.netPerQtl}/क्विंटल, एकूण सुमारे ${f.winner.total} हातात.`,
    headlineLocal: (f) => `${f.winner.name} यांना विका: ${f.winner.netPerQtl}/क्विंटल, एकूण सुमारे ${f.winner.total} हातात.`,
    trap: (t) =>
      `${t.name} येथे भाव ${t.headlineAdvantagePerQtl}/क्विंटल जास्त दिसतो, पण भाडे, हमाली आणि शुल्क वजा केल्यावर तुम्हाला ${t.shortfallTotal} कमी मिळतील.`,
    beatsRunnerUp: (f, r) => `या मालावर ${f.winner.name} येथे ${r.name} पेक्षा ${r.marginTotal} जास्त मिळतात.`,
    localWorse: (l) =>
      `${l.buyerName} — ${l.offerPerQtl}/क्विंटलची ऑफर ${l.differenceTotal} ने कमी आहे. ${l.mandiName} इतके मिळण्यासाठी किमान ${l.breakEvenPerQtl}/क्विंटल मागा.`,
    localBetter: (l) => `${l.buyerName} — ${l.offerPerQtl}/क्विंटलची ऑफर ${l.mandiName} पेक्षा ${l.differenceTotal} ने चांगली आहे, आणि बाजारात जावे लागत नाही.`,
    freightBelow: (r, fl) =>
      `ट्रकचे भाडे ${fl.ratePerKm}/किमी पेक्षा कमी झाले तरच ${r} फायदेशीर ठरेल${fl.runnerUpFreightPerQtl ? ` (${r} पर्यंत सुमारे ${fl.runnerUpFreightPerQtl}/क्विंटल भाडे)` : ""}.`,
    freightAbove: (r, fl) => `ट्रकचे भाडे ${fl.ratePerKm}/किमी पेक्षा जास्त झाले, तर ${r} फायदेशीर ठरेल.`,
    lotSize: (r, q) => `${q} क्विंटल किंवा जास्त माल असेल (स्वतःचा किंवा शेअर ट्रकमध्ये), तर ${r} येथे जास्त मिळतील.`,
    gradeEstimated: "मालाचा दर्जा हा तुमचा स्वतःचा अंदाज आहे. खरेदीदाराने त्या दिवशी कमी दर्जा दिला, तर भाव कमी मिळेल.",
    caution: (f) =>
      `हे अंदाज आहेत, ${f.data.asOfDate} च्या संदर्भ भावांवर आधारित${f.data.isStale ? `, जे ${f.data.ageDays} दिवस जुने आहेत` : ""}${f.data.isIllustrative ? " (डेमो डेटा, उदाहरणादाखल)" : ""}. प्रत्यक्ष भाव त्या दिवशीची आवक आणि तुमच्या मालाच्या दर्जावर अवलंबून असतो.`,
  },
};

/** The caution line is always ours, never AI-written, so the disclaimer can't be dropped. */
export function cautionText(facts: VerdictFacts): string {
  return PHRASES[facts.language].caution(facts);
}

/** Fully deterministic explanation, used offline and whenever Gemini is unavailable or rejected. */
export function templateExplanation(facts: VerdictFacts): Explanation {
  const p = PHRASES[facts.language];
  const points: string[] = [];

  if (facts.trap) points.push(p.trap(facts.trap));
  else if (facts.runnerUp) points.push(p.beatsRunnerUp(facts, facts.runnerUp));

  if (facts.localOffer && !facts.winner.isLocalOffer) points.push(p.localWorse(facts.localOffer));
  if (facts.localOffer?.isBetter && facts.winner.isLocalOffer) points.push(p.localBetter(facts.localOffer));

  if (facts.runnerUp) {
    const runner = facts.runnerUp.name;
    if (facts.freightFlip?.runnerUpWinsWhen === "below") points.push(p.freightBelow(runner, facts.freightFlip));
    else if (facts.freightFlip?.runnerUpWinsWhen === "above") points.push(p.freightAbove(runner, facts.freightFlip));
    if (facts.lotSizeFlipQtl) points.push(p.lotSize(runner, facts.lotSizeFlipQtl));
  }

  if (facts.gradeIsEstimated && !facts.winner.isLocalOffer) points.push(p.gradeEstimated);

  return {
    headline: facts.winner.isLocalOffer ? p.headlineLocal(facts) : p.headlineMandi(facts),
    points: points.slice(0, EXPLANATION.maxPoints),
    caution: cautionText(facts),
  };
}
