import type { MandiId } from "./mandis";

/**
 * Farmer origins (taluka towns) with precomputed road distances to each mandi.
 * Distances are approximate road kilometres rounded to the nearest 5 km,
 * bundled so the app never depends on a live routing service.
 */
export interface Origin {
  readonly id: string;
  readonly name: string;
  readonly district: string;
  /** Names people may type or say for this place (English, Hindi, Marathi). */
  readonly aliases: readonly string[];
  readonly distancesKm: Readonly<Record<MandiId, number>>;
}

export const DISTANCE_NOTE = "Approximate road distances, rounded to 5 km. Edit if your route differs.";

export const ORIGINS = [
  {
    id: "latur",
    name: "Latur",
    district: "Latur",
    aliases: ["latur", "लातूर", "लातुर"],
    distancesKm: {
      "latur-apmc": 5,
      "solapur-apmc": 110,
      "pune-apmc": 345,
      "akola-apmc": 330,
      "nashik-apmc": 420,
      "kolhapur-apmc": 360,
    },
  },
  {
    id: "ausa",
    name: "Ausa",
    district: "Latur",
    aliases: ["ausa", "औसा"],
    distancesKm: {
      "latur-apmc": 20,
      "solapur-apmc": 100,
      "pune-apmc": 330,
      "akola-apmc": 350,
      "nashik-apmc": 420,
      "kolhapur-apmc": 340,
    },
  },
  {
    id: "dharashiv",
    name: "Dharashiv (Osmanabad)",
    district: "Dharashiv",
    aliases: ["dharashiv", "osmanabad", "धाराशिव", "उस्मानाबाद"],
    distancesKm: {
      "latur-apmc": 70,
      "solapur-apmc": 70,
      "pune-apmc": 280,
      "akola-apmc": 400,
      "nashik-apmc": 380,
      "kolhapur-apmc": 300,
    },
  },
  {
    id: "barshi",
    name: "Barshi",
    district: "Solapur",
    aliases: ["barshi", "बार्शी"],
    distancesKm: {
      "latur-apmc": 105,
      "solapur-apmc": 75,
      "pune-apmc": 240,
      "akola-apmc": 420,
      "nashik-apmc": 330,
      "kolhapur-apmc": 260,
    },
  },
  {
    id: "baramati",
    name: "Baramati",
    district: "Pune",
    aliases: ["baramati", "बारामती"],
    distancesKm: {
      "latur-apmc": 270,
      "solapur-apmc": 155,
      "pune-apmc": 100,
      "akola-apmc": 520,
      "nashik-apmc": 300,
      "kolhapur-apmc": 190,
    },
  },
  {
    id: "niphad",
    name: "Niphad",
    district: "Nashik",
    aliases: ["niphad", "निफाड"],
    distancesKm: {
      "latur-apmc": 400,
      "solapur-apmc": 380,
      "pune-apmc": 230,
      "akola-apmc": 360,
      "nashik-apmc": 35,
      "kolhapur-apmc": 460,
    },
  },
  {
    id: "murtizapur",
    name: "Murtizapur",
    district: "Akola",
    aliases: ["murtizapur", "मूर्तिजापूर", "मुर्तिजापुर"],
    distancesKm: {
      "latur-apmc": 330,
      "solapur-apmc": 480,
      "pune-apmc": 530,
      "akola-apmc": 40,
      "nashik-apmc": 400,
      "kolhapur-apmc": 720,
    },
  },
  {
    id: "kagal",
    name: "Kagal",
    district: "Kolhapur",
    aliases: ["kagal", "कागल"],
    distancesKm: {
      "latur-apmc": 380,
      "solapur-apmc": 250,
      "pune-apmc": 245,
      "akola-apmc": 720,
      "nashik-apmc": 460,
      "kolhapur-apmc": 20,
    },
  },
] as const satisfies readonly Origin[];

const BY_ID: ReadonlyMap<string, Origin> = new Map(ORIGINS.map((o) => [o.id, o]));

export function getOrigin(id: string): Origin | undefined {
  return BY_ID.get(id);
}

/** Match free text (e.g. a place name Gemini extracted) to a known origin. */
export function matchOrigin(text: string): Origin | undefined {
  const needle = text.trim().toLowerCase();
  if (!needle) return undefined;
  return ORIGINS.find((o) => o.aliases.some((a) => a.toLowerCase() === needle) || o.id === needle);
}
