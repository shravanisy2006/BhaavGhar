import { describe, expect, it } from "vitest";
import {
  CostAssumptionsSchema,
  DecisionInputSchema,
  MarketQuoteSchema,
  ParsedIntentSchema,
} from "@/schemas/domain";

const validCosts = {
  vehicleRatePerKm: 40,
  tripFixedCost: 1000,
  vehicleCapacityQtl: 100,
  hamaliPerQtl: 25,
  commissionPct: 2,
  mandiCessPct: 1,
  transitShrinkagePct: 0.5,
};

const validInput = {
  commodity: "soybean",
  quantityQtl: 50,
  originId: "ausa",
  qualityGrade: "FAQ",
  costs: validCosts,
};

const validQuote = {
  source: "BhaavGhar demo snapshot (illustrative)",
  sourceKind: "snapshot",
  mandiId: "latur-apmc",
  mandiName: "Latur APMC",
  district: "Latur",
  commodity: "soybean",
  gradeBasis: "FAQ",
  unit: "INR_PER_QUINTAL",
  minPrice: 4200,
  modalPrice: 4450,
  maxPrice: 4600,
  asOfDate: "2026-12-08",
};

describe("DecisionInputSchema", () => {
  it("accepts a minimal valid request and defaults gradeIsEstimated to true", () => {
    const parsed = DecisionInputSchema.parse(validInput);
    expect(parsed.gradeIsEstimated).toBe(true);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])("rejects quantity %s", (q) => {
    expect(DecisionInputSchema.safeParse({ ...validInput, quantityQtl: q }).success).toBe(false);
  });

  it("rejects a shared-truck pool smaller than the farmer's own lot", () => {
    const r = DecisionInputSchema.safeParse({ ...validInput, sharedTruckPoolQtl: 30 });
    expect(r.success).toBe(false);
  });

  it("accepts a pool equal to or larger than the farmer's own lot", () => {
    expect(DecisionInputSchema.safeParse({ ...validInput, sharedTruckPoolQtl: 50 }).success).toBe(true);
    expect(DecisionInputSchema.safeParse({ ...validInput, sharedTruckPoolQtl: 120 }).success).toBe(true);
  });

  it("rejects unknown fields so nothing unvalidated slips through", () => {
    const r = DecisionInputSchema.safeParse({ ...validInput, isAdmin: true });
    expect(r.success).toBe(false);
  });

  it("rejects an unsupported commodity", () => {
    expect(DecisionInputSchema.safeParse({ ...validInput, commodity: "gold" }).success).toBe(false);
  });

  it("rejects an origin id that is not a clean slug", () => {
    expect(DecisionInputSchema.safeParse({ ...validInput, originId: "../etc/passwd" }).success).toBe(false);
  });
});

describe("CostAssumptionsSchema", () => {
  it("accepts sensible defaults", () => {
    expect(CostAssumptionsSchema.safeParse(validCosts).success).toBe(true);
  });

  it("rejects negative or absurd values", () => {
    expect(CostAssumptionsSchema.safeParse({ ...validCosts, hamaliPerQtl: -1 }).success).toBe(false);
    expect(CostAssumptionsSchema.safeParse({ ...validCosts, commissionPct: 40 }).success).toBe(false);
    expect(CostAssumptionsSchema.safeParse({ ...validCosts, vehicleCapacityQtl: 0 }).success).toBe(false);
  });
});

describe("MarketQuoteSchema", () => {
  it("accepts a well-formed quote", () => {
    expect(MarketQuoteSchema.safeParse(validQuote).success).toBe(true);
  });

  it("rejects prices that violate min ≤ modal ≤ max", () => {
    expect(MarketQuoteSchema.safeParse({ ...validQuote, minPrice: 4500 }).success).toBe(false);
    expect(MarketQuoteSchema.safeParse({ ...validQuote, maxPrice: 4400 }).success).toBe(false);
  });

  it("rejects non-ISO dates and wrong units", () => {
    expect(MarketQuoteSchema.safeParse({ ...validQuote, asOfDate: "08/12/2026" }).success).toBe(false);
    expect(MarketQuoteSchema.safeParse({ ...validQuote, unit: "INR_PER_KG" }).success).toBe(false);
  });

  it("requires provenance", () => {
    const withoutSource: Record<string, unknown> = { ...validQuote };
    delete withoutSource.source;
    expect(MarketQuoteSchema.safeParse(withoutSource).success).toBe(false);
  });
});

describe("ParsedIntentSchema", () => {
  it("accepts a partial parse", () => {
    expect(ParsedIntentSchema.safeParse({ commodity: "tur", quantityQtl: 12 }).success).toBe(true);
  });

  it("rejects extra keys an LLM might invent (e.g. a computed price)", () => {
    const r = ParsedIntentSchema.safeParse({ commodity: "tur", netPrice: 6100 });
    expect(r.success).toBe(false);
  });
});
