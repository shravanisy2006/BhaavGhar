import { PARSER } from "@/config";
import { matchOrigin, ORIGINS } from "@/data/origins";
import type { Commodity, Language, ParsedIntent, QualityGrade } from "@/schemas/domain";
import { ParsedIntentSchema } from "@/schemas/domain";
import { normalizeDigits } from "./sanitize";

/**
 * Deterministic parser for English, Hindi and Marathi (incl. Hinglish).
 * Used when no Gemini key is configured, when Gemini fails, and to fill
 * gaps Gemini leaves. It only extracts what the farmer said; it never guesses prices.
 */

const COMMODITY_WORDS: Readonly<Record<Commodity, readonly string[]>> = {
  soybean: ["soybean", "soyabean", "soya", "soyabin", "सोयाबीन", "सोयाबिन", "सोया"],
  tur: ["tur", "toor", "tuar", "arhar", "pigeon pea", "तूर", "तुर", "तुअर", "अरहर"],
  cotton: ["cotton", "kapas", "kapus", "कापूस", "कपास", "कापुस"],
  onion: ["onion", "onions", "kanda", "pyaz", "pyaaz", "कांदा", "कांदे", "प्याज", "प्याज़"],
  chana: ["chana", "gram", "harbhara", "हरभरा", "चना", "हरबरा"],
};

const GRADE_WORDS: Readonly<Record<QualityGrade, readonly string[]>> = {
  FAQ: ["faq", "good quality", "achha maal", "चांगला", "अच्छा माल", "बढ़िया"],
  AVERAGE: ["average", "moisture", "wet", "ओलावा", "ओला", "नमी", "गीला", "मध्यम"],
  BELOW_AVERAGE: ["below average", "poor", "bad quality", "kharab", "खराब", "हलका"],
};

const QUANTITY_UNITS = "(?:quintals?|qtls?|qtl|q|क्विंटल|क्विन्टल|कुंटल|क्वि|kwintal|kvintal)";
const OFFER_WORDS = "(?:offer|rate|bhav|bhaav|price|भाव|दर|ऑफर|ऑफ़र|रेट|₹|rs\\.?|inr)";
const POOL_WORDS = "(?:pool|pooled|shared truck|share truck|sharing|एकत्र|मिलकर|मिळून|साझा|शेअर)";

const MARATHI_MARKERS = ["आहे", "आहेत", "मध्ये", "हून", "पासून", "माझ्या", "माझा", "माझे", "कांदा", "हरभरा", "कापूस", "विकू", "मिळून", "क्विंटलचा"];
const HINDI_MARKERS = ["है", "हैं", "में", "से", "मेरे", "मेरा", "प्याज", "चना", "कपास", "बेचूं", "बेचना", "मिलकर"];

const isDevanagari = (s: string) => /[ऀ-ॿ]/.test(s);

/** Latin words need word boundaries; Devanagari words are matched as substrings. */
function containsWord(text: string, word: string): boolean {
  if (isDevanagari(word)) return text.includes(word);
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z])${escaped}(?:$|[^a-z])`, "i").test(text);
}

function findKey<K extends string>(text: string, table: Readonly<Record<K, readonly string[]>>): K | undefined {
  // Longer phrases first, so "below average" wins over "average".
  const entries = (Object.entries(table) as [K, readonly string[]][])
    .flatMap(([key, words]) => words.map((w) => [key, w] as const))
    .sort((a, b) => b[1].length - a[1].length);
  return entries.find(([, w]) => containsWord(text, w))?.[0];
}

export function detectLanguage(text: string): Language {
  if (!isDevanagari(text)) return "en";
  const score = (markers: readonly string[]) => markers.filter((m) => text.includes(m)).length;
  return score(MARATHI_MARKERS) > score(HINDI_MARKERS) ? "mr" : "hi";
}

function takeNumber(text: string, pattern: RegExp): { value?: number; rest: string } {
  const m = pattern.exec(text);
  if (!m?.groups?.n) return { rest: text };
  const value = Number(m.groups.n);
  return { value: Number.isFinite(value) ? value : undefined, rest: text.replace(m[0], " ") };
}

function findOrigin(text: string): string | undefined {
  for (const origin of ORIGINS) {
    if (origin.aliases.some((a) => containsWord(text, a.toLowerCase()))) return origin.name;
  }
  return undefined;
}

export function parseWithRules(rawText: string): ParsedIntent {
  let text = normalizeDigits(rawText).toLowerCase();

  // Pool and offer first, so their numbers are not mistaken for the lot size.
  const pool = takeNumber(text, new RegExp(`${POOL_WORDS}\\D{0,25}?(?<n>\\d+(?:\\.\\d+)?)`, "i"));
  text = pool.rest;
  const offer = takeNumber(text, new RegExp(`${OFFER_WORDS}\\D{0,15}?(?<n>\\d{3,7}(?:\\.\\d+)?)`, "i"));
  text = offer.rest;
  let quantity = takeNumber(text, new RegExp(`(?<n>\\d+(?:\\.\\d+)?)\\s*${QUANTITY_UNITS}(?![a-z])`, "i"));
  if (quantity.value === undefined) {
    // One bare, plausible lot size left over (e.g. "50 soybean latur") is taken as the quantity.
    const bare = text.match(/\d+(?:\.\d+)?/g) ?? [];
    if (bare.length === 1 && Number(bare[0]) > 0 && Number(bare[0]) <= PARSER.maxBareQuantityQtl) quantity = { value: Number(bare[0]), rest: text };
  }

  const originText = findOrigin(normalizeDigits(rawText).toLowerCase());

  const candidate = {
    commodity: findKey(normalizeDigits(rawText).toLowerCase(), COMMODITY_WORDS),
    quantityQtl: quantity.value,
    originText,
    qualityGrade: findKey(normalizeDigits(rawText).toLowerCase(), GRADE_WORDS),
    localBuyerOfferPerQtl: offer.value,
    sharedTruckPoolQtl: pool.value,
    detectedLanguage: detectLanguage(rawText),
  };

  // Drop anything that does not pass the same schema Gemini output must pass.
  const clean = Object.fromEntries(Object.entries(candidate).filter(([, v]) => v !== undefined));
  const parsed = ParsedIntentSchema.safeParse(clean);
  if (parsed.success) return parsed.data;
  const keep: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(clean)) {
    if (ParsedIntentSchema.safeParse({ [k]: v }).success) keep[k] = v;
  }
  return ParsedIntentSchema.parse(keep);
}

export { matchOrigin };
