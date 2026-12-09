import type { IntentResult } from "@/ai/intentParser";
import { getOrigin } from "@/data/origins";
import {
  DEFAULT_WAITING_CHARGE_PER_VEHICLE,
  type Commodity,
  type CostAssumptions,
  type DecisionInputRaw,
  type PaymentTerm,
  type QualityGrade,
} from "@/schemas/domain";
import type { Scenario } from "./scenarios";

/** One buyer offer as typed (strings while typing; validated by the schema). */
export interface BuyerDraft {
  readonly name: string;
  readonly offer: string;
  readonly cuts: string;
  readonly payment: PaymentTerm;
}

export const MAX_BUYERS = 3;
export const EMPTY_BUYER: BuyerDraft = { name: "", offer: "", cuts: "", payment: "today" };

/**
 * The form as the farmer sees it. Text fields stay strings while typing;
 * conversion and validation happen in one place (toDecisionInput + the schema).
 */
export interface FormState {
  readonly commodity: Commodity;
  readonly quantity: string;
  readonly originId: string;
  readonly grade: QualityGrade;
  readonly buyers: readonly BuyerDraft[];
  readonly poolOn: boolean;
  readonly pool: string;
  /** Mandis the farmer expects an overnight queue at. */
  readonly busyMandiIds: readonly string[];
  readonly waitingCharge: number;
}

export type RequiredField = "quantityQtl" | "origin";

export function formFromScenario(s: Scenario): FormState {
  return {
    commodity: s.commodity,
    quantity: String(s.quantityQtl),
    originId: s.originId,
    grade: s.grade,
    buyers: s.localOfferPerQtl ? [{ ...EMPTY_BUYER, offer: String(s.localOfferPerQtl) }] : [],
    poolOn: s.sharedTruckPoolQtl !== undefined,
    pool: String(s.sharedTruckPoolQtl ?? 100),
    busyMandiIds: [],
    waitingCharge: DEFAULT_WAITING_CHARGE_PER_VEHICLE,
  };
}

const toNumber = (s: string) => (s.trim() === "" ? Number.NaN : Number(s.replace(/,/g, "")));

/**
 * Merge what the farmer said into the form. Only fields the sentence actually
 * provided are changed; everything else keeps its current value. A spoken
 * "local offer" fills the first buyer row.
 */
export function applyIntent(form: FormState, result: Pick<IntentResult, "intent" | "originId">): FormState {
  const i = result.intent;
  const offer = i.localBuyerOfferPerQtl;
  return {
    ...form,
    ...(i.commodity ? { commodity: i.commodity } : {}),
    ...(i.quantityQtl ? { quantity: String(i.quantityQtl) } : {}),
    ...(result.originId ? { originId: result.originId } : {}),
    ...(i.qualityGrade ? { grade: i.qualityGrade } : {}),
    ...(offer ? { buyers: [{ ...(form.buyers[0] ?? EMPTY_BUYER), offer: String(offer) }, ...form.buyers.slice(1)] } : {}),
    ...(i.sharedTruckPoolQtl ? { poolOn: true, pool: String(i.sharedTruckPoolQtl) } : {}),
  };
}

/** Required fields that are still empty or unusable in the form itself. */
export function missingFields(form: FormState): RequiredField[] {
  const qty = toNumber(form.quantity);
  return [
    ...(Number.isFinite(qty) && qty > 0 ? [] : (["quantityQtl"] as const)),
    ...(getOrigin(form.originId) ? [] : (["origin"] as const)),
  ];
}

export function toDecisionInput(form: FormState, costs: CostAssumptions): DecisionInputRaw {
  // Rows the farmer opened but left without a price are ignored, not errors.
  const buyers = form.buyers
    .filter((b) => b.offer.trim() !== "")
    .map((b) => ({
      name: b.name,
      offerPerQtl: toNumber(b.offer),
      deductionPerQtl: b.cuts.trim() === "" ? 0 : toNumber(b.cuts),
      payment: b.payment,
    }));
  return {
    commodity: form.commodity,
    quantityQtl: toNumber(form.quantity),
    originId: form.originId,
    qualityGrade: form.grade,
    gradeIsEstimated: true,
    ...(buyers.length ? { buyerOffers: buyers } : {}),
    ...(form.poolOn ? { sharedTruckPoolQtl: toNumber(form.pool) } : {}),
    ...(form.busyMandiIds.length ? { busyMandiIds: [...form.busyMandiIds], waitingChargePerVehicle: form.waitingCharge } : {}),
    // The app always picks the cheapest tempo / mini truck / truck for the load.
    fitVehicle: true,
    costs,
  };
}

/**
 * The "Commission & cess" slider sets their total. Cess stays as it is and
 * commission takes the rest; if the total drops below the cess, cess shrinks
 * to the total and commission is zero. Both always stay within schema limits.
 */
export function splitCommissionCess(totalPct: number, cessPct: number): Pick<CostAssumptions, "commissionPct" | "mandiCessPct"> {
  const total = Math.max(0, totalPct);
  const cess = Math.min(cessPct, total, 10);
  return { commissionPct: Math.min(15, Math.round((total - cess) * 100) / 100), mandiCessPct: cess };
}
