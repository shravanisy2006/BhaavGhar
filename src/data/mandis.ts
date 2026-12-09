/**
 * Mandis (APMC market yards) covered by BhaavGhar.
 * `agmarknetNames` are the market names used in the data.gov.in / Agmarknet
 * daily price feed, used to match live records to a mandi.
 */
export interface Mandi {
  readonly id: string;
  readonly name: string;
  readonly district: string;
  readonly agmarknetNames: readonly string[];
}

export const MANDIS = [
  { id: "latur-apmc", name: "Latur APMC", district: "Latur", agmarknetNames: ["Latur"] },
  { id: "pune-apmc", name: "Pune APMC (Gultekdi)", district: "Pune", agmarknetNames: ["Pune"] },
  { id: "solapur-apmc", name: "Solapur APMC", district: "Solapur", agmarknetNames: ["Solapur"] },
  { id: "akola-apmc", name: "Akola APMC", district: "Akola", agmarknetNames: ["Akola"] },
  { id: "nashik-apmc", name: "Nashik APMC", district: "Nashik", agmarknetNames: ["Nashik"] },
  { id: "kolhapur-apmc", name: "Kolhapur APMC", district: "Kolhapur", agmarknetNames: ["Kolhapur"] },
] as const satisfies readonly Mandi[];

export type MandiId = (typeof MANDIS)[number]["id"];

const BY_ID: ReadonlyMap<string, Mandi> = new Map(MANDIS.map((m) => [m.id, m]));
const BY_AGMARKNET_NAME: ReadonlyMap<string, Mandi> = new Map(
  MANDIS.flatMap((m) => m.agmarknetNames.map((n) => [n.toLowerCase(), m] as const)),
);

export function getMandi(id: string): Mandi | undefined {
  return BY_ID.get(id);
}

export function findMandiByAgmarknetName(name: string): Mandi | undefined {
  return BY_AGMARKNET_NAME.get(name.trim().toLowerCase());
}
