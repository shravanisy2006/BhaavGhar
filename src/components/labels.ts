import type { FlipPoint, VehicleLine } from "@/engine/types";
import { formatNumber, formatRupees } from "@/lib/format";
import type { UiText } from "@/i18n";

/** "1 truck + 1 tempo" in the active language. */
export function vehiclePlanText(plan: readonly VehicleLine[], t: UiText): string {
  return plan.map((l) => `${l.count} ${t.vehicles[l.type]}`).join(" + ");
}

/** A flip threshold in its everyday unit: ₹/km, %, quintals or ₹. */
export function formatFlipValue(f: Pick<FlipPoint, "parameter" | "thresholdValue">, t: UiText): string {
  switch (f.parameter) {
    case "commissionPct":
    case "mandiCessPct":
    case "transitShrinkagePct":
      return `${formatNumber(f.thresholdValue, 2)}%`;
    case "quantityQtl":
    case "sharedTruckPoolQtl":
      return `${formatNumber(f.thresholdValue)} ${t.qtl}`;
    case "vehicleRatePerKm":
      return `${formatRupees(f.thresholdValue, 1)}/${t.km}`;
    case "hamaliPerQtl":
      return `${formatRupees(f.thresholdValue)}${t.perQtl}`;
    default:
      return formatRupees(f.thresholdValue);
  }
}

/** "Pune APMC wins if truck hire is below ₹31.1/km" in the active language. */
export function flipSentence(f: FlipPoint, runner: string, t: UiText): string {
  const v = formatFlipValue(f, t);
  const phrase =
    f.kind === "discrete"
      ? f.runnerUpWinsWhen === "above"
        ? t.flipAtLeast(v)
        : t.flipAtMost(v)
      : f.runnerUpWinsWhen === "below"
        ? t.flipBelow(v)
        : t.flipAbove(v);
  return `${t.winsIf(runner)} ${t.flipParams[f.parameter]} ${phrase}`;
}
