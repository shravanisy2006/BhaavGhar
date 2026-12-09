import type { DecisionInput } from "@/schemas/domain";
import { computeFreight } from "./freight";
import { gradeAdjustedPrice } from "./grade";
import { LOCAL_OPTION_ID, type MarketOption, type OptionResult } from "./types";

/** The inputs that affect an option's take-home. */
export type PricingInput = Pick<
  DecisionInput,
  "quantityQtl" | "qualityGrade" | "sharedTruckPoolQtl" | "costs"
>;

/**
 * Estimated take-home for one selling option.
 *
 * Mandi (the farmer carries the lot to market):
 *   sold quantity = quantity × (1 − shrinkage%)
 *   gross         = grade-adjusted price × sold quantity
 *   take-home     = gross − commission% − cess% (both on gross)
 *                   − hamali × quantity − farmer's share of freight
 *
 * Local buyer (farm-gate offer): take-home = offer × quantity. The offer
 * already reflects the buyer's view of quality, and the buyer collects.
 *
 * Per-quintal figures are per quintal loaded at the farm, so that
 * headline − deductions = net holds exactly for every option.
 */
export function computeOption(option: MarketOption, input: PricingInput): OptionResult {
  const qty = input.quantityQtl;
  if (!(qty > 0)) throw new RangeError("quantityQtl must be positive");

  if (option.kind === "local") {
    const offer = option.offerPerQtl;
    return {
      optionId: LOCAL_OPTION_ID,
      label: "Local buyer offer",
      kind: "local",
      headlinePerQtl: offer,
      gradeAdjustedPerQtl: offer,
      deductionsPerQtl: {
        gradeAdjustment: 0,
        transitShrinkage: 0,
        commission: 0,
        mandiCess: 0,
        hamali: 0,
        freight: 0,
      },
      totalDeductionsPerQtl: 0,
      netPerQtl: offer,
      totalTakeHome: offer * qty,
    };
  }

  const { quote, distanceKm } = option;
  const { costs } = input;
  const headline = quote.modalPrice;
  const price = gradeAdjustedPrice(quote, input.qualityGrade);

  const shrinkFraction = costs.transitShrinkagePct / 100;
  const soldQty = qty * (1 - shrinkFraction);
  const gross = price * soldQty;
  const commission = gross * (costs.commissionPct / 100);
  const cess = gross * (costs.mandiCessPct / 100);
  const hamali = costs.hamaliPerQtl * qty;
  const freight = computeFreight({
    distanceKm,
    ownQtl: qty,
    poolQtl: input.sharedTruckPoolQtl,
    costs,
  });

  const totalTakeHome = gross - commission - cess - hamali - freight.farmerShare;

  const deductionsPerQtl = {
    gradeAdjustment: headline - price,
    transitShrinkage: price * shrinkFraction,
    commission: commission / qty,
    mandiCess: cess / qty,
    hamali: costs.hamaliPerQtl,
    freight: freight.perQtl,
  };
  const totalDeductionsPerQtl = Object.values(deductionsPerQtl).reduce((a, b) => a + b, 0);

  return {
    optionId: quote.mandiId,
    label: quote.mandiName,
    kind: "mandi",
    headlinePerQtl: headline,
    gradeAdjustedPerQtl: price,
    deductionsPerQtl,
    totalDeductionsPerQtl,
    netPerQtl: totalTakeHome / qty,
    totalTakeHome,
    quote,
    freight,
  };
}
