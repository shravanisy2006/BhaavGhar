import "server-only";
import { LIVE_MARKET_PAGE_SIZE, TIMEOUTS } from "@/config";
import { z } from "zod";
import { MarketQuoteSchema, type Commodity, type MarketQuote } from "@/schemas/domain";
import { findMandiByAgmarknetName } from "./mandis";

/**
 * data.gov.in resource: "Current Daily Price of Various Commodities from
 * Various Markets (Mandi)", published from Agmarknet.
 */
export const AGMARKNET_RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";
const BASE_URL = "https://api.data.gov.in/resource/";
export const LIVE_SOURCE_LABEL = "Agmarknet via data.gov.in (live)";

/** Commodity names as they appear in the Agmarknet feed. */
export const AGMARKNET_COMMODITY_NAMES: Readonly<Record<Commodity, string>> = {
  soybean: "Soyabean",
  tur: "Arhar (Tur/Red Gram)(Whole)",
  cotton: "Cotton",
  onion: "Onion",
  chana: "Bengal Gram(Gram)(Whole)",
};

export type LiveFailureReason = "LIVE_TIMEOUT" | "LIVE_REQUEST_FAILED" | "LIVE_INVALID_RESPONSE";

export class LiveDataError extends Error {
  constructor(readonly reason: LiveFailureReason) {
    // The message is the reason code only: it must never contain the request URL (which holds the API key).
    super(reason);
    this.name = "LiveDataError";
  }
}

const ResponseSchema = z.object({ records: z.array(z.unknown()) });

const Price = z.coerce.number().finite().nonnegative();
const RecordSchema = z.object({
  state: z.string(),
  market: z.string(),
  commodity: z.string(),
  arrival_date: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/),
  min_price: Price,
  max_price: Price,
  modal_price: Price,
});

/** "08/12/2026" → "2026-12-08" */
export function agmarknetDateToIso(ddmmyyyy: string): string {
  const [dd, mm, yyyy] = ddmmyyyy.split("/");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Turn raw feed records into validated quotes for our mandis.
 * Records that are malformed, from another state or commodity, from a mandi we
 * do not cover, or with inconsistent prices are skipped. If a mandi has several
 * records, the latest date wins.
 */
export function mapAgmarknetRecords(records: readonly unknown[], commodity: Commodity): MarketQuote[] {
  const wantedCommodity = AGMARKNET_COMMODITY_NAMES[commodity].toLowerCase();
  const latest = new Map<string, MarketQuote>();

  for (const raw of records) {
    const rec = RecordSchema.safeParse(raw);
    if (!rec.success) continue;
    const r = rec.data;
    if (r.state.trim().toLowerCase() !== "maharashtra") continue;
    if (r.commodity.trim().toLowerCase() !== wantedCommodity) continue;
    const mandi = findMandiByAgmarknetName(r.market);
    if (!mandi) continue;

    const quote = MarketQuoteSchema.safeParse({
      source: LIVE_SOURCE_LABEL,
      sourceKind: "live",
      mandiId: mandi.id,
      mandiName: mandi.name,
      district: mandi.district,
      commodity,
      gradeBasis: "FAQ (as reported)",
      unit: "INR_PER_QUINTAL",
      minPrice: r.min_price,
      modalPrice: r.modal_price,
      maxPrice: r.max_price,
      asOfDate: agmarknetDateToIso(r.arrival_date),
    });
    if (!quote.success) continue;

    const existing = latest.get(mandi.id);
    if (!existing || quote.data.asOfDate > existing.asOfDate) latest.set(mandi.id, quote.data);
  }

  return [...latest.values()];
}

export interface LiveFetchOptions {
  readonly apiKey: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

/** Fetch today's Maharashtra quotes for one commodity. Throws LiveDataError on any failure. */
export async function fetchAgmarknetQuotes(
  commodity: Commodity,
  { apiKey, fetchImpl = fetch, timeoutMs = TIMEOUTS.liveMarketMs }: LiveFetchOptions,
): Promise<MarketQuote[]> {
  const url = new URL(`${BASE_URL}${AGMARKNET_RESOURCE_ID}`);
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", String(LIVE_MARKET_PAGE_SIZE));
  url.searchParams.set("filters[state.keyword]", "Maharashtra");
  url.searchParams.set("filters[commodity]", AGMARKNET_COMMODITY_NAMES[commodity]);

  let response: Response;
  try {
    response = await fetchImpl(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/json" },
      cache: "no-store",
    });
  } catch (error) {
    const isTimeout = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    throw new LiveDataError(isTimeout ? "LIVE_TIMEOUT" : "LIVE_REQUEST_FAILED");
  }
  if (!response.ok) throw new LiveDataError("LIVE_REQUEST_FAILED");

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new LiveDataError("LIVE_INVALID_RESPONSE");
  }
  const parsed = ResponseSchema.safeParse(body);
  if (!parsed.success) throw new LiveDataError("LIVE_INVALID_RESPONSE");

  return mapAgmarknetRecords(parsed.data.records, commodity);
}
