import { FRESHNESS } from "@/config";
import type { Freshness } from "@/schemas/domain";

/** Market dates are calendar days in India Standard Time. */
const IST_OFFSET_MINUTES = 5 * 60 + 30;
const MS_PER_DAY = 86_400_000;

export const FRESHNESS_RULES = FRESHNESS;

/** Today's date in IST as YYYY-MM-DD. */
export function istDateString(now: Date): string {
  return new Date(now.getTime() + IST_OFFSET_MINUTES * 60_000).toISOString().slice(0, 10);
}

/** Whole calendar days between asOfDate and today (IST). Never negative. */
export function ageInDays(asOfDate: string, now: Date): number {
  const today = Date.parse(`${istDateString(now)}T00:00:00Z`);
  const asOf = Date.parse(`${asOfDate}T00:00:00Z`);
  if (Number.isNaN(asOf)) throw new RangeError(`Invalid asOfDate: ${asOfDate}`);
  return Math.max(0, Math.round((today - asOf) / MS_PER_DAY));
}

export interface FreshnessInfo {
  readonly level: Freshness;
  readonly ageDays: number;
}

/** FRESH (0–1 days), AGING (2 days), STALE (more than 2 days old). */
export function classifyFreshness(asOfDate: string, now: Date): FreshnessInfo {
  const ageDays = ageInDays(asOfDate, now);
  const level: Freshness =
    ageDays <= FRESHNESS_RULES.freshMaxDays
      ? "FRESH"
      : ageDays <= FRESHNESS_RULES.agingMaxDays
        ? "AGING"
        : "STALE";
  return { level, ageDays };
}

/** Freshness of every quote, keyed by mandi id. */
export function freshnessByMandi(
  quotes: readonly { readonly mandiId: string; readonly asOfDate: string }[],
  now: Date,
): Record<string, FreshnessInfo> {
  return Object.fromEntries(quotes.map((q) => [q.mandiId, classifyFreshness(q.asOfDate, now)]));
}
