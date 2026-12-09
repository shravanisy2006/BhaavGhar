import type { FlipPoint, Verdict } from "@/engine/types";
import { formatNumber, formatRupees } from "@/lib/format";
import type { UiText } from "./i18n";
import { Card } from "./ui";

function formatValue(f: FlipPoint, t: UiText): string {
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
    default:
      return formatRupees(f.thresholdValue);
  }
}

function phrase(f: FlipPoint, t: UiText): string {
  const v = formatValue(f, t);
  if (f.kind === "discrete") return f.runnerUpWinsWhen === "above" ? t.flipAtLeast(v) : t.flipAtMost(v);
  return f.runnerUpWinsWhen === "below" ? t.flipBelow(v) : t.flipAbove(v);
}

export function FlipPoints({ t, verdict }: { t: UiText; verdict: Verdict }) {
  const runner = verdict.runnerUp;
  if (!runner) return null;
  const runnerName = runner.kind === "local" ? t.localOffer.split("(")[0] : runner.label;

  return (
    <Card title={`🔁 ${t.flipTitle}`}>
      {verdict.flipPoints.length === 0 ? (
        <p>{t.flipNone}</p>
      ) : (
        <>
          <p className="mb-2">
            <strong>{runnerName}</strong> {t.flipIntro}
          </p>
          <ul className="flex flex-col gap-2">
            {verdict.flipPoints.map((f) => (
              <li key={`${f.parameter}-${f.runnerUpWinsWhen}`} className="rounded-lg bg-soil-50 px-3 py-2">
                {t.flipParams[f.parameter]}: <strong>{phrase(f, t)}</strong>
                {f.runnerUpFreightPerQtlAtThreshold !== undefined ? (
                  <span className="text-soil-900/70">
                    {" "}
                    (≈ {formatRupees(f.runnerUpFreightPerQtlAtThreshold)}
                    {t.perQtl})
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
