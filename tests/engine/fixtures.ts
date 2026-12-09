import type { CostAssumptions, DecisionInputRaw, MarketQuote } from "@/schemas/domain";

/**
 * Scenario used across engine tests (all numbers worked out by hand in comments):
 * 30 qtl soybean, FAQ grade, from a village 20 km from Latur and 260 km from Pune.
 */
export const COSTS: CostAssumptions = {
  vehicleRatePerKm: 40,
  tripFixedCost: 1000,
  vehicleCapacityQtl: 100,
  hamaliPerQtl: 25,
  commissionPct: 2,
  mandiCessPct: 1,
  transitShrinkagePct: 0.5,
};

function quote(overrides: Partial<MarketQuote> & Pick<MarketQuote, "mandiId" | "mandiName">): MarketQuote {
  return {
    source: "test fixture",
    sourceKind: "snapshot",
    district: "Test",
    commodity: "soybean",
    gradeBasis: "FAQ",
    unit: "INR_PER_QUINTAL",
    minPrice: 4000,
    modalPrice: 4450,
    maxPrice: 4800,
    asOfDate: "2026-12-08",
    ...overrides,
  };
}

export const LATUR = quote({ mandiId: "latur-apmc", mandiName: "Latur APMC", modalPrice: 4450, minPrice: 4250 });
export const PUNE = quote({ mandiId: "pune-apmc", mandiName: "Pune APMC", modalPrice: 4700, minPrice: 4400 });
export const NASHIK_ONION = quote({
  mandiId: "nashik-apmc",
  mandiName: "Nashik APMC",
  commodity: "onion",
  minPrice: 1500,
  modalPrice: 1800,
  maxPrice: 2000,
});

export const DISTANCES: Readonly<Record<string, number>> = {
  "latur-apmc": 20,
  "pune-apmc": 260,
};

export const BASE_INPUT: DecisionInputRaw = {
  commodity: "soybean",
  quantityQtl: 30,
  originId: "ausa",
  qualityGrade: "FAQ",
  costs: COSTS,
};
