import type { DeductionsPerQtl, OptionResult } from "@/engine/types";

export type WaterfallKey = "headline" | keyof DeductionsPerQtl | "net";

export interface WaterfallStep {
  readonly key: WaterfallKey;
  /** ₹/qtl this step represents (positive). */
  readonly amount: number;
  /** Where the bar starts and ends on the ₹/qtl axis. */
  readonly from: number;
  readonly to: number;
  readonly kind: "total" | "deduction";
}

/** Largest deduction first, so the cost that matters most is read first. */
const DEDUCTION_ORDER: readonly (keyof DeductionsPerQtl)[] = [
  "waiting",
  "buyerCuts",
  "freight",
  "gradeAdjustment",
  "commission",
  "transitShrinkage",
  "hamali",
  "mandiCess",
];

/**
 * Advertised price → each deduction → estimated net, as waterfall steps.
 * Built only from the engine's itemized deductions, so the steps always land
 * exactly on the engine's net (headline − Σ deductions = net).
 * Deductions under ₹0.5/qtl are left out of the picture, not out of the maths:
 * the final bar is always the engine's net.
 */
export function buildWaterfall(option: OptionResult, minVisible = 0.5): WaterfallStep[] {
  const steps: WaterfallStep[] = [
    { key: "headline", amount: option.headlinePerQtl, from: 0, to: option.headlinePerQtl, kind: "total" },
  ];
  let level = option.headlinePerQtl;
  const ordered = [...DEDUCTION_ORDER].sort((a, b) => option.deductionsPerQtl[b] - option.deductionsPerQtl[a]);
  for (const key of ordered) {
    const amount = option.deductionsPerQtl[key];
    const next = level - amount;
    if (amount >= minVisible) steps.push({ key, amount, from: next, to: level, kind: "deduction" });
    level = next;
  }
  steps.push({ key: "net", amount: option.netPerQtl, from: 0, to: option.netPerQtl, kind: "total" });
  return steps;
}
