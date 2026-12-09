import "server-only";
import type { Commodity, MarketQuote } from "@/schemas/domain";
import { fetchAgmarknetQuotes, LiveDataError, type LiveFailureReason } from "./agmarknet";
import { snapshotQuotes } from "./snapshot";

export type MarketDataMode = "snapshot" | "live-with-fallback";

export type FallbackReason = "NO_API_KEY" | "LIVE_NO_MATCHING_RECORDS" | LiveFailureReason;

export interface MarketDataResult {
  readonly commodity: Commodity;
  readonly quotes: readonly MarketQuote[];
  /**
   * snapshot: all quotes from the bundled demo snapshot
   * live: every quote is live
   * mixed: live where available, snapshot for the remaining mandis
   */
  readonly origin: "snapshot" | "live" | "mixed";
  /** Why live data was not used, when it was requested. */
  readonly fallbackReason?: FallbackReason;
}

export interface MarketDataOptions {
  readonly mode: MarketDataMode;
  readonly apiKey?: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

/**
 * Reference quotes for one commodity. Never throws for network problems:
 * any live-data failure falls back to the bundled snapshot and says why.
 * Every quote keeps its own source label, so mixed results stay honest.
 */
export async function getMarketQuotes(commodity: Commodity, options: MarketDataOptions): Promise<MarketDataResult> {
  const snapshot = snapshotQuotes(commodity);
  const fallback = (fallbackReason?: FallbackReason): MarketDataResult => ({
    commodity,
    quotes: snapshot,
    origin: "snapshot",
    fallbackReason,
  });

  if (options.mode === "snapshot") return fallback();
  if (!options.apiKey) return fallback("NO_API_KEY");

  let live: MarketQuote[];
  try {
    live = await fetchAgmarknetQuotes(commodity, {
      apiKey: options.apiKey,
      fetchImpl: options.fetchImpl,
      timeoutMs: options.timeoutMs,
    });
  } catch (error) {
    const reason: FallbackReason = error instanceof LiveDataError ? error.reason : "LIVE_REQUEST_FAILED";
    console.warn(`[market-data] live fetch failed (${reason}); using snapshot`);
    return fallback(reason);
  }

  if (live.length === 0) return fallback("LIVE_NO_MATCHING_RECORDS");

  const merged = new Map(snapshot.map((q) => [q.mandiId, q] as const));
  for (const q of live) merged.set(q.mandiId, q);
  const quotes = [...merged.values()];

  return {
    commodity,
    quotes,
    origin: quotes.every((q) => q.sourceKind === "live") ? "live" : "mixed",
  };
}
