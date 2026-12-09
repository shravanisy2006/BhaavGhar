import { describe, expect, it } from "vitest";
import { parseIntent } from "@/ai";
import { defaultCosts } from "@/data";
import { applyIntent, formFromScenario, missingFields, splitCommissionCess, toDecisionInput, type FormState } from "@/lib/formState";
import { DEFAULT_SCENARIO } from "@/lib/scenarios";
import { DecisionInputSchema } from "@/schemas/domain";

const base: FormState = formFromScenario(DEFAULT_SCENARIO);

describe("applyIntent: voice/text → form", () => {
  it("fills every field the sentence gave, immediately", async () => {
    const parsed = await parseIntent("50 quintal soybean from Latur, local offer 4150");
    const form = applyIntent({ ...base, quantity: "", buyers: [] }, parsed);
    expect(form).toMatchObject({ commodity: "soybean", quantity: "50", originId: "latur" });
    expect(form.buyers).toEqual([{ name: "", offer: "4150", cuts: "", payment: "today" }]);
  });

  it("keeps fields the sentence did not mention", async () => {
    const parsed = await parseIntent("tur 40 quintal");
    const form = applyIntent(base, parsed);
    expect(form).toMatchObject({ commodity: "tur", quantity: "40", originId: base.originId });
  });

  it("turns on the shared truck when a pool is mentioned", async () => {
    const form = applyIntent(base, await parseIntent("40 qtl tur from Barshi, shared truck 100"));
    expect(form).toMatchObject({ poolOn: true, pool: "100", originId: "barshi" });
  });
});

describe("missingFields: what is still needed", () => {
  it("does not ask for a village the form already has, even if the sentence omitted it", async () => {
    const parsed = await parseIntent("50 quintal soybean");
    expect(parsed.missingFields).toContain("origin");
    expect(missingFields(applyIntent(base, parsed))).toEqual([]);
  });

  it("lists only fields that are genuinely empty or unusable", () => {
    expect(missingFields({ ...base, quantity: "" })).toEqual(["quantityQtl"]);
    expect(missingFields({ ...base, quantity: "0" })).toEqual(["quantityQtl"]);
    expect(missingFields({ ...base, originId: "atlantis" })).toEqual(["origin"]);
  });
});

describe("toDecisionInput", () => {
  it("produces a valid engine input, leaving optional fields out when unset", () => {
    const input = toDecisionInput(base, defaultCosts("soybean"));
    expect(DecisionInputSchema.safeParse(input).success).toBe(true);
    expect(input).not.toHaveProperty("buyerOffers");
    expect(input).not.toHaveProperty("sharedTruckPoolQtl");
    expect(input).not.toHaveProperty("busyMandiIds");
    expect(input.fitVehicle).toBe(true);
  });

  it("accepts Indian digit grouping in typed numbers", () => {
    const buyers = [{ name: "Shree", offer: "4,150", cuts: "", payment: "today" as const }];
    expect(toDecisionInput({ ...base, buyers }, defaultCosts("soybean")).buyerOffers).toEqual([
      { name: "Shree", offerPerQtl: 4150, deductionPerQtl: 0, payment: "today" },
    ]);
  });

  it("ignores buyer rows without a price, and sends busy mandis with their waiting charge", () => {
    const form = { ...base, buyers: [{ name: "Empty", offer: " ", cuts: "", payment: "later" as const }], busyMandiIds: ["latur-apmc"] };
    const input = toDecisionInput(form, defaultCosts("soybean"));
    expect(input).not.toHaveProperty("buyerOffers");
    expect(input).toMatchObject({ busyMandiIds: ["latur-apmc"], waitingChargePerVehicle: 800 });
    expect(DecisionInputSchema.safeParse(input).success).toBe(true);
  });

  it("lets the schema reject bad typed values", () => {
    expect(DecisionInputSchema.safeParse(toDecisionInput({ ...base, quantity: "abc" }, defaultCosts("soybean"))).success).toBe(false);
  });
});

describe("splitCommissionCess", () => {
  it("keeps cess and gives the rest to commission", () => {
    expect(splitCommissionCess(3.5, 1)).toEqual({ commissionPct: 2.5, mandiCessPct: 1 });
  });

  it("never goes negative when the total is below the cess", () => {
    expect(splitCommissionCess(0.5, 1)).toEqual({ commissionPct: 0, mandiCessPct: 0.5 });
    expect(splitCommissionCess(-2, 1)).toEqual({ commissionPct: 0, mandiCessPct: 0 });
  });
});
