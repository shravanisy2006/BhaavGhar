// Client-safe data exports. Server-only modules (live fetching) are imported
// directly from "@/data/marketData" by server code.
export { defaultCosts, DEFAULT_COSTS } from "./defaults";
export { ageInDays, classifyFreshness, FRESHNESS_RULES, freshnessByMandi, istDateString, type FreshnessInfo } from "./freshness";
export { findMandiByAgmarknetName, getMandi, MANDIS, type Mandi, type MandiId } from "./mandis";
export { DISTANCE_NOTE, getOrigin, matchOrigin, ORIGINS, type Origin } from "./origins";
export { getSnapshot, snapshotQuotes, type Snapshot } from "./snapshot";
