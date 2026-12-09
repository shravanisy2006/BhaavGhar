import { describe, expect, it } from "vitest";
import { computeFreight } from "@/engine";

const costs = { vehicleRatePerKm: 40, tripFixedCost: 1000, vehicleCapacityQtl: 100 };

describe("computeFreight", () => {
  it("charges one vehicle trip to a lone farmer", () => {
    // 1000 + 40 × 260 = 11,400 for one truck, all paid by the farmer
    const f = computeFreight({ distanceKm: 260, ownQtl: 30, costs });
    expect(f.vehicles).toBe(1);
    expect(f.totalTripCost).toBe(11_400);
    expect(f.farmerShare).toBe(11_400);
    expect(f.perQtl).toBeCloseTo(380, 10);
    expect(f.isPooled).toBe(false);
  });

  it("splits one truck across a pooled lot in proportion to quintals", () => {
    // Pool of 90 qtl still fits one truck: farmer pays 30/90 of 11,400
    const f = computeFreight({ distanceKm: 260, ownQtl: 30, poolQtl: 90, costs });
    expect(f.vehicles).toBe(1);
    expect(f.farmerShare).toBeCloseTo(3_800, 10);
    expect(f.perQtl).toBeCloseTo(126.666_667, 5);
    expect(f.isPooled).toBe(true);
  });

  it("hires extra vehicles once the load exceeds capacity", () => {
    const f = computeFreight({ distanceKm: 100, ownQtl: 150, costs });
    expect(f.vehicles).toBe(2);
    expect(f.totalTripCost).toBe(2 * (1000 + 4000));
  });

  it("treats a pool smaller than the own lot as selling alone", () => {
    const f = computeFreight({ distanceKm: 50, ownQtl: 40, poolQtl: 10, costs });
    expect(f.loadQtl).toBe(40);
    expect(f.isPooled).toBe(false);
  });

  it("rejects impossible inputs", () => {
    expect(() => computeFreight({ distanceKm: 10, ownQtl: 0, costs })).toThrow(RangeError);
    expect(() => computeFreight({ distanceKm: -1, ownQtl: 5, costs })).toThrow(RangeError);
  });
});
