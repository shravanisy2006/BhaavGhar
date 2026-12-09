import type { Commodity, MarketQuote } from "@/schemas/domain";

/** A place the farmer could sell: a mandi at some distance, or a farm-gate local offer. */
export type MarketOption =
  | { readonly kind: "mandi"; readonly quote: MarketQuote; readonly distanceKm: number }
  | { readonly kind: "local"; readonly offerPerQtl: number };

export const LOCAL_OPTION_ID = "local-buyer";

/** How the farmer's share of the transport bill was worked out. */
export interface FreightBreakdown {
  readonly distanceKm: number;
  /** Quintals on the vehicle(s): the pooled lot, or the farmer's own lot. */
  readonly loadQtl: number;
  readonly vehicles: number;
  readonly costPerVehicleTrip: number;
  readonly totalTripCost: number;
  /** The farmer's share of the trip cost, proportional to their quintals. */
  readonly farmerShare: number;
  readonly perQtl: number;
  readonly isPooled: boolean;
}

/**
 * Everything that separates the headline price from what the farmer keeps,
 * in ₹ per quintal loaded at the farm. These always add up exactly:
 *   headlinePerQtl − sum(deductions) = netPerQtl
 */
export interface DeductionsPerQtl {
  /** Headline (modal) price minus the price this grade is likely to fetch. */
  readonly gradeAdjustment: number;
  readonly transitShrinkage: number;
  readonly commission: number;
  readonly mandiCess: number;
  readonly hamali: number;
  readonly freight: number;
}

export interface OptionResult {
  readonly optionId: string;
  readonly label: string;
  readonly kind: MarketOption["kind"];
  /** Price the farmer sees advertised: mandi modal price, or the local offer. */
  readonly headlinePerQtl: number;
  /** Price expected for this lot's grade (equals headline for a local offer). */
  readonly gradeAdjustedPerQtl: number;
  readonly deductionsPerQtl: DeductionsPerQtl;
  readonly totalDeductionsPerQtl: number;
  /** Estimated net realization per quintal loaded at the farm. */
  readonly netPerQtl: number;
  /** Estimated total take-home for the whole lot. */
  readonly totalTakeHome: number;
  /** Provenance of the reference price (mandi options only). */
  readonly quote?: MarketQuote;
  readonly freight?: FreightBreakdown;
}

/** An option with a higher headline price than the winner that still pays less. */
export interface Trap {
  readonly optionId: string;
  readonly label: string;
  readonly headlinePerQtl: number;
  /** How much higher its headline price is than the winner's. */
  readonly headlineAdvantagePerQtl: number;
  /** How much less it actually pays per quintal than the winner. */
  readonly netShortfallPerQtl: number;
  readonly netShortfallTotal: number;
}

export interface LocalOfferCheck {
  readonly offerPerQtl: number;
  readonly bestMandiId: string;
  readonly bestMandiLabel: string;
  readonly bestMandiNetPerQtl: number;
  /** A local offer at or above this ₹/qtl matches the best mandi. */
  readonly breakEvenOfferPerQtl: number;
  readonly isOfferBetter: boolean;
  /** Offer total minus best-mandi total (negative = the offer pays less). */
  readonly differenceTotal: number;
}

export const FLIP_PARAMETERS = [
  "vehicleRatePerKm",
  "tripFixedCost",
  "hamaliPerQtl",
  "commissionPct",
  "mandiCessPct",
  "transitShrinkagePct",
  "quantityQtl",
  "sharedTruckPoolQtl",
] as const;
export type FlipParameter = (typeof FLIP_PARAMETERS)[number];

/**
 * The value at which the runner-up would overtake the winner, holding
 * every other input fixed.
 * - continuous: the exact break-even value; the runner-up wins beyond it.
 * - discrete (lot sizes, whole quintals): the first value at which the runner-up wins.
 */
export interface FlipPoint {
  readonly parameter: FlipParameter;
  readonly kind: "continuous" | "discrete";
  readonly currentValue: number;
  readonly thresholdValue: number;
  readonly runnerUpWinsWhen: "below" | "above";
  /** For vehicleRatePerKm: the runner-up's freight ₹/qtl at the threshold. */
  readonly runnerUpFreightPerQtlAtThreshold?: number;
}

export type ExclusionReason = "NO_DISTANCE" | "COMMODITY_MISMATCH";

export interface Verdict {
  readonly commodity: Commodity;
  readonly quantityQtl: number;
  readonly gradeIsEstimated: boolean;
  /** All options, best first. */
  readonly ranked: readonly OptionResult[];
  readonly winner: OptionResult;
  readonly runnerUp?: OptionResult;
  readonly marginVsRunnerUp?: { readonly perQtl: number; readonly total: number };
  readonly traps: readonly Trap[];
  readonly localOfferCheck?: LocalOfferCheck;
  readonly flipPoints: readonly FlipPoint[];
  readonly excluded: readonly { readonly mandiId: string; readonly reason: ExclusionReason }[];
}
