import type { Freshness } from "@/schemas/domain";

/** Badge colours for a quote's freshness, shared by the top bar and the summary. */
export const FRESHNESS_BADGE: Readonly<Record<Freshness, string>> = {
  FRESH: "border-forest/30 bg-forest-soft text-forest",
  AGING: "border-terracotta/40 bg-terracotta-soft text-terracotta-ink",
  STALE: "border-terracotta bg-terracotta-soft text-terracotta-ink",
};
