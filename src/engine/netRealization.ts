import { DEFAULT_WAITING_CHARGE_PER_VEHICLE, type DecisionInput } from "@/schemas/domain";
import { computeFreight } from "./freight";
import { gradeAdjustedPrice } from "./grade";
import { buyerOptionId, LOCAL_OPTION_ID, type MarketOption, type OptionResult } from "./types";

/** The inputs that affect an option's take-home. */
export type PricingInput = Pick<DecisionInput, "quantityQtl" | "qualityGrade" | "sharedTruckPoolQtl" | "costs"> &
  Partial<Pick<DecisionInput, "fitVehicle" | "waitingChargePerVehicle">>;

/**
 * Estimated take-home for one selling option.
 *
 * Mandi (the farmer carries the lot to market):
 *   sold quantity = quantity × (1 − shrinkage%)
 *   gross         = grade-adjusted price × sold quantity
 *   take-home     = gross − commission% − cess% (both on gross)
 *                   − hamali × quantity − farmer's share of freight
 *
 * Farm-gate buyer: take-home = (offer − buyer's cuts) × quantity. The offer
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
    const cuts = option.deductionPerQtl ?? 0;
    return {
      optionId: option.buyer ? buyerOptionId(option.buyer.number) : LOCAL_OPTION_ID,
      // An English label for logs and the API; screens and explanations name options with optionDisplayName.
      label: option.buyer ? option.buyer.name || `Buyer ${option.buyer.number}` : "Local buyer offer",
      kind: "local",
      buyer: option.buyer,
      headlinePerQtl: offer,
      gradeAdjustedPerQtl: offer,
      deductionsPerQtl: {
        gradeAdjustment: 0,
        transitShrinkage: 0,
        commission: 0,
        mandiCess: 0,
        hamali: 0,
        freight: 0,
        waiting: 0,
        buyerCuts: cuts,
      },
      totalDeductionsPerQtl: cuts,
      netPerQtl: offer - cuts,
      totalTakeHome: (offer - cuts) * qty,
      payment: option.payment ?? "today",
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
    fitVehicle: input.fitVehicle ?? false,
    waitingPerVehicle: option.busy ? (input.waitingChargePerVehicle ?? DEFAULT_WAITING_CHARGE_PER_VEHICLE) : 0,
  });
  // The waiting charge is part of the trip bill but shown as its own cost.
  const waitingShare = freight.waitingCharge * (qty / freight.loadQtl);

  const totalTakeHome = gross - commission - cess - hamali - freight.farmerShare;

  const deductionsPerQtl = {
    gradeAdjustment: headline - price,
    transitShrinkage: price * shrinkFraction,
    commission: commission / qty,
    mandiCess: cess / qty,
    hamali: costs.hamaliPerQtl,
    freight: (freight.farmerShare - waitingShare) / qty,
    waiting: waitingShare / qty,
    buyerCuts: 0,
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
