import { CostAssumptionsSchema, type Commodity, type CostAssumptions } from "@/schemas/domain";

/**
 * Starting values for the cost sliders. They are typical figures for
 * Maharashtra mandis, not official rates: every one is editable, and the UI
 * labels them as estimates.
 *
 * - Vehicle: a hired 10-tonne (100 qtl) truck at ₹40/km plus ₹1,000 per trip.
 * - Commission (adat) and market cess are charged on the sale value.
 * - Transit shrinkage is higher for perishable onion and moisture-prone cotton.
 */
const VEHICLE = { vehicleRatePerKm: 40, tripFixedCost: 1000, vehicleCapacityQtl: 100 } as const;

export const DEFAULT_COSTS: Readonly<Record<Commodity, CostAssumptions>> = {
  soybean: { ...VEHICLE, hamaliPerQtl: 25, commissionPct: 2, mandiCessPct: 1, transitShrinkagePct: 0.5 },
  tur: { ...VEHICLE, hamaliPerQtl: 25, commissionPct: 2, mandiCessPct: 1, transitShrinkagePct: 0.5 },
  chana: { ...VEHICLE, hamaliPerQtl: 25, commissionPct: 2, mandiCessPct: 1, transitShrinkagePct: 0.5 },
  cotton: { ...VEHICLE, hamaliPerQtl: 30, commissionPct: 1, mandiCessPct: 1, transitShrinkagePct: 1 },
  onion: { ...VEHICLE, hamaliPerQtl: 20, commissionPct: 4, mandiCessPct: 1, transitShrinkagePct: 3 },
};

export function defaultCosts(commodity: Commodity): CostAssumptions {
  // Parse returns a fresh copy, so callers can never mutate the shared defaults.
  return CostAssumptionsSchema.parse(DEFAULT_COSTS[commodity]);
}
