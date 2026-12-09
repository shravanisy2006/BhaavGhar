import type { IntentResult } from "@/ai/intentParser";
import { getOrigin } from "@/data/origins";
import type { Commodity, CostAssumptions, DecisionInputRaw, QualityGrade } from "@/schemas/domain";
import type { Scenario } from "./scenarios";

/**
 * The form as the farmer sees it. Text fields stay strings while typing;
 * conversion and validation happen in one place (toDecisionInput + the schema).
 */
export interface FormState {
  readonly commodity: Commodity;
  readonly quantity: string;
  readonly originId: string;
  readonly grade: QualityGrade;
  readonly offer: string;
  readonly poolOn: boolean;
  readonly pool: string;
}

export type RequiredField = "quantityQtl" | "origin";

export function formFromScenario(s: Scenario): FormState {
  return {
    commodity: s.commodity,
    quantity: String(s.quantityQtl),
    originId: s.originId,
    grade: s.grade,
    offer: s.localOfferPerQtl ? String(s.localOfferPerQtl) : "",
    poolOn: s.sharedTruckPoolQtl !== undefined,
    pool: String(s.sharedTruckPoolQtl ?? 100),
  };
}

const toNumber = (s: string) => (s.trim() === "" ? Number.NaN : Number(s.replace(/,/g, "")));

/**
 * Merge what the farmer said into the form. Only fields the sentence actually
 * provided are changed; everything else keeps its current value.
 */
export function applyIntent(form: FormState, result: Pick<IntentResult, "intent" | "originId">): FormState {
  const i = result.intent;
  return {
    ...form,
    ...(i.commodity ? { commodity: i.commodity } : {}),
    ...(i.quantityQtl ? { quantity: String(i.quantityQtl) } : {}),
    ...(result.originId ? { originId: result.originId } : {}),
    ...(i.qualityGrade ? { grade: i.qualityGrade } : {}),
    ...(i.localBuyerOfferPerQtl ? { offer: String(i.localBuyerOfferPerQtl) } : {}),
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
  return {
    commodity: form.commodity,
    quantityQtl: toNumber(form.quantity),
    originId: form.originId,
    qualityGrade: form.grade,
    gradeIsEstimated: true,
    ...(form.offer.trim() ? { localBuyerOfferPerQtl: toNumber(form.offer) } : {}),
    ...(form.poolOn ? { sharedTruckPoolQtl: toNumber(form.pool) } : {}),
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
