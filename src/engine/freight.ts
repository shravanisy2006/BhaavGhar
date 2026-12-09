import type { CostAssumptions } from "@/schemas/domain";
import type { FreightBreakdown, VehicleLine, VehicleType } from "./types";

type VehicleCosts = Pick<CostAssumptions, "vehicleRatePerKm" | "tripFixedCost" | "vehicleCapacityQtl">;

/**
 * Smaller vehicles, priced relative to the truck sliders so one "truck hire"
 * slider moves every vehicle together. Typical Maharashtra figures, editable via
 * the truck sliders; the factors themselves are transparent assumptions.
 *   tempo / pickup (chhota hathi): ~15 qtl, ~45% of truck ₹/km, ~50% of its trip fee
 *   mini truck: ~40 qtl, ~65% of truck ₹/km, ~75% of its trip fee
 */
export const SMALL_VEHICLES: readonly { type: Exclude<VehicleType, "truck">; capacityQtl: number; rateFactor: number; fixedFactor: number }[] = [
  { type: "tempo", capacityQtl: 15, rateFactor: 0.45, fixedFactor: 0.5 },
  { type: "miniTruck", capacityQtl: 40, rateFactor: 0.65, fixedFactor: 0.75 },
];

interface Vehicle {
  readonly type: VehicleType;
  readonly capacityQtl: number;
  readonly costPerTrip: number;
}

function fleet(costs: VehicleCosts, distanceKm: number, fit: boolean): Vehicle[] {
  const truck: Vehicle = {
    type: "truck",
    capacityQtl: costs.vehicleCapacityQtl,
    costPerTrip: costs.tripFixedCost + costs.vehicleRatePerKm * distanceKm,
  };
  if (!fit) return [truck];
  const small = SMALL_VEHICLES.filter((v) => v.capacityQtl < costs.vehicleCapacityQtl).map((v) => ({
    type: v.type,
    capacityQtl: v.capacityQtl,
    costPerTrip: costs.tripFixedCost * v.fixedFactor + costs.vehicleRatePerKm * v.rateFactor * distanceKm,
  }));
  return [...small, truck];
}

function lines(entries: readonly (readonly [Vehicle, number])[]): VehicleLine[] {
  return entries.filter(([, n]) => n > 0).map(([v, count]) => ({ type: v.type, count, capacityQtl: v.capacityQtl, costPerTrip: v.costPerTrip }));
}

/**
 * Cheapest way to carry `loadQtl`: the cheaper of (a) only one vehicle type, or
 * (b) as many of the largest vehicle as fit fully, plus the cheapest single-type
 * fleet for the remainder. Deterministic: ties go to fewer vehicles.
 */
export function planVehicles(loadQtl: number, vehicles: readonly Vehicle[], waitingPerVehicle = 0): { plan: VehicleLine[]; total: number; count: number } {
  const cost = (v: Vehicle, n: number) => n * (v.costPerTrip + waitingPerVehicle);
  const candidates: { plan: VehicleLine[]; total: number; count: number }[] = [];

  for (const v of vehicles) {
    const n = Math.ceil(loadQtl / v.capacityQtl);
    candidates.push({ plan: lines([[v, n]]), total: cost(v, n), count: n });
  }

  const largest = vehicles.reduce((a, b) => (b.capacityQtl > a.capacityQtl ? b : a));
  const full = Math.floor(loadQtl / largest.capacityQtl);
  const rest = loadQtl - full * largest.capacityQtl;
  if (full > 0 && rest > 0) {
    for (const v of vehicles) {
      if (v === largest) continue;
      const n = Math.ceil(rest / v.capacityQtl);
      candidates.push({ plan: lines([[largest, full], [v, n]]), total: cost(largest, full) + cost(v, n), count: full + n });
    }
  }

  return candidates.reduce((best, c) => (c.total < best.total - 1e-9 || (Math.abs(c.total - best.total) <= 1e-9 && c.count < best.count) ? c : best));
}

export interface FreightInput {
  readonly distanceKm: number;
  readonly ownQtl: number;
  /** Total pooled lot including the farmer's own quintals; omit when selling alone. */
  readonly poolQtl?: number;
  readonly costs: VehicleCosts;
  /** Choose the cheapest tempo / mini-truck / truck mix instead of always the truck. */
  readonly fitVehicle?: boolean;
  /** Driver waiting charge per vehicle (busy mandi). */
  readonly waitingPerVehicle?: number;
}

/**
 * Transport is hired vehicles per trip:
 *   cost per vehicle = trip fee + ₹/km × distance (+ waiting charge at a busy mandi)
 * Enough vehicles are hired to carry the whole load, and the bill is split
 * across every quintal on board. The farmer pays for their own quintals only,
 * which is why a shared truck lowers their per-quintal freight.
 * With fitVehicle, small lots go in a tempo or mini truck instead of a half-empty truck.
 */
export function computeFreight({ distanceKm, ownQtl, poolQtl, costs, fitVehicle = false, waitingPerVehicle = 0 }: FreightInput): FreightBreakdown {
  if (!(ownQtl > 0)) throw new RangeError("ownQtl must be positive");
  if (!(distanceKm >= 0)) throw new RangeError("distanceKm must be zero or more");

  const loadQtl = Math.max(poolQtl ?? ownQtl, ownQtl);
  const { plan, total, count } = planVehicles(loadQtl, fleet(costs, distanceKm, fitVehicle), waitingPerVehicle);
  const farmerShare = total * (ownQtl / loadQtl);
  const biggest = plan.reduce((a, b) => (b.capacityQtl > a.capacityQtl ? b : a));

  return {
    distanceKm,
    loadQtl,
    vehicles: count,
    plan,
    costPerVehicleTrip: biggest.costPerTrip,
    waitingCharge: count * waitingPerVehicle,
    totalTripCost: total,
    farmerShare,
    perQtl: farmerShare / ownQtl,
    isPooled: loadQtl > ownQtl,
  };
}
