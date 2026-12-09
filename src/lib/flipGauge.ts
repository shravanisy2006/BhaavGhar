import { UI } from "@/config";
import type { FlipParameter, FlipPoint, Verdict } from "@/engine/types";

/** Order in which flip points are worth showing in the hero callout. */
const PRIORITY: readonly FlipParameter[] = [
  "vehicleRatePerKm",
  "quantityQtl",
  "sharedTruckPoolQtl",
  "hamaliPerQtl",
  "commissionPct",
  "transitShrinkagePct",
  "mandiCessPct",
  "tripFixedCost",
];

/** The single most useful flip point for the hero card, if any. */
export function primaryFlip(verdict: Verdict): FlipPoint | undefined {
  for (const p of PRIORITY) {
    const flip = verdict.flipPoints.find((f) => f.parameter === p);
    if (flip) return flip;
  }
  return undefined;
}

export interface FlipProximity {
  /** Where the threshold sits on the slider, 0–100 (%). */
  readonly markerPct: number;
  /** Distance from the current value to the threshold, in the parameter's units. */
  readonly distance: number;
  /** Within `nearFraction` of the slider range from flipping. */
  readonly isNear: boolean;
}

/**
 * How close a slider is to its flip point, for the gauge marker and pulse.
 * Returns undefined when the threshold lies outside the slider's range.
 */
export function flipProximity(
  flip: Pick<FlipPoint, "currentValue" | "thresholdValue">,
  range: { readonly min: number; readonly max: number },
  nearFraction: number = UI.flipNearFraction,
): FlipProximity | undefined {
  const span = range.max - range.min;
  if (span <= 0 || flip.thresholdValue < range.min || flip.thresholdValue > range.max) return undefined;
  const distance = Math.abs(flip.thresholdValue - flip.currentValue);
  return {
    markerPct: ((flip.thresholdValue - range.min) / span) * 100,
    distance,
    isNear: distance <= span * nearFraction,
  };
}
