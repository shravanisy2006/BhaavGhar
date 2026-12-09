import type { FreshnessInfo } from "@/data/freshness";
import type { DeductionsPerQtl, OptionResult } from "@/engine/types";
import { formatRupees } from "@/lib/format";
import type { UiText } from "./i18n";
import { Badge, Card } from "./ui";

const SEGMENTS: readonly { key: keyof DeductionsPerQtl; color: string }[] = [
  { key: "freight", color: "bg-chilli-600" },
  { key: "gradeAdjustment", color: "bg-purple-500" },
  { key: "commission", color: "bg-turmeric-500" },
  { key: "mandiCess", color: "bg-amber-300" },
  { key: "hamali", color: "bg-sky-500" },
  { key: "transitShrinkage", color: "bg-stone-400" },
];

interface Props {
  t: UiText;
  options: readonly OptionResult[];
  distances: Readonly<Record<string, number>>;
  freshness: Readonly<Record<string, FreshnessInfo>>;
}

/**
 * Bars show only the costs (₹/qtl), on a shared scale. Costs are a small slice
 * of the price, so drawing whole prices would hide exactly the difference that matters.
 */
export function OptionBreakdown({ t, options, distances, freshness }: Props) {
  const maxCost = Math.max(1, ...options.map((o) => o.totalDeductionsPerQtl));

  return (
    <Card title={t.compare}>
      <ul className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-hidden="true">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-1">
            <span className={`inline-block size-3 rounded-sm ${s.color}`} /> {t.deductions[s.key]}
          </li>
        ))}
      </ul>

      <ol className="flex flex-col gap-5">
        {options.map((o, index) => {
          const fresh = o.quote ? freshness[o.quote.mandiId] : undefined;
          const parts = SEGMENTS.filter((s) => o.deductionsPerQtl[s.key] > 0.5);
          const detail = parts.map((s) => `${t.deductions[s.key]} ${formatRupees(o.deductionsPerQtl[s.key])}`).join(" · ");
          return (
            <li key={o.optionId} className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <p className="font-bold">
                  {index + 1}. {o.kind === "local" ? t.localOffer.split("(")[0] : o.label}
                  {distances[o.optionId] !== undefined ? (
                    <span className="font-normal text-soil-900/70">
                      {" "}
                      · {distances[o.optionId]} {t.km}
                    </span>
                  ) : null}
                </p>
                {fresh && fresh.level !== "FRESH" ? <Badge tone={fresh.level}>{t.freshness[fresh.level]}</Badge> : null}
              </div>
              <p className="text-sm">
                {t.advertised} {formatRupees(o.headlinePerQtl)} − {t.deductionsTotal}{" "}
                {formatRupees(o.totalDeductionsPerQtl)} ={" "}
                <strong className="text-leaf-700">
                  {formatRupees(o.netPerQtl)}
                  {t.perQtl}
                </strong>{" "}
                <span className="text-soil-900/70">(≈ {formatRupees(o.totalTakeHome)})</span>
              </p>
              {parts.length ? (
                <>
                  <div
                    className="flex h-5 overflow-hidden rounded-md"
                    style={{ width: `${(o.totalDeductionsPerQtl / maxCost) * 100}%` }}
                    role="img"
                    aria-label={`${t.deductionsTotal} ${formatRupees(o.totalDeductionsPerQtl)}${t.perQtl}: ${detail}`}
                  >
                    {parts.map((s) => (
                      <div
                        key={s.key}
                        className={s.color}
                        style={{ width: `${(o.deductionsPerQtl[s.key] / o.totalDeductionsPerQtl) * 100}%` }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-soil-900/70">{detail}</p>
                </>
              ) : (
                <p className="text-xs text-soil-900/70">{t.noDeductions}</p>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
