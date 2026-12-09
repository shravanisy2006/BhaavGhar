import type { CostAssumptions } from "@/schemas/domain";
import type { FreightBreakdown } from "./types";

export interface FreightInput {
  readonly distanceKm: number;
  readonly ownQtl: number;
  /** Total pooled lot including the farmer's own quintals; omit when selling alone. */
  readonly poolQtl?: number;
  readonly costs: Pick<CostAssumptions, "vehicleRatePerKm" | "tripFixedCost" | "vehicleCapacityQtl">;
}

/**
 * Transport is a hired vehicle per trip:
 *   cost per vehicle = tripFixedCost + vehicleRatePerKm × distanceKm
 * Enough vehicles are hired to carry the whole load, and the bill is split
 * across every quintal on board. The farmer pays for their own quintals only,
 * which is why a shared truck lowers their per-quintal freight.
 */
export function computeFreight({ distanceKm, ownQtl, poolQtl, costs }: FreightInput): FreightBreakdown {
  if (!(ownQtl > 0)) throw new RangeError("ownQtl must be positive");
  if (!(distanceKm >= 0)) throw new RangeError("distanceKm must be zero or more");

  const loadQtl = Math.max(poolQtl ?? ownQtl, ownQtl);
  const vehicles = Math.ceil(loadQtl / costs.vehicleCapacityQtl);
  const costPerVehicleTrip = costs.tripFixedCost + costs.vehicleRatePerKm * distanceKm;
  const totalTripCost = vehicles * costPerVehicleTrip;
  const farmerShare = totalTripCost * (ownQtl / loadQtl);

  return {
    distanceKm,
    loadQtl,
    vehicles,
    costPerVehicleTrip,
    totalTripCost,
    farmerShare,
    perQtl: farmerShare / ownQtl,
    isPooled: loadQtl > ownQtl,
  };
}
