import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import { formatRupees } from "@/lib/format";
import { type UiText, optionDisplayName } from "@/i18n";
import { vehiclePlanText } from "./labels";

interface Props {
  t: UiText;
  verdict: Verdict;
  distances: Readonly<Record<string, number>>;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  /** Highlight the winner and traps (result page). The live calculation keeps rows neutral. */
  showVerdict?: boolean;
}

/** Every market in one table: reference price − costs = estimated net. */
export function MarketTable({ t, verdict, distances, freshness, showVerdict = false }: Props) {
  const trapIds = new Set(verdict.traps.map((tr) => tr.optionId));
  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="text-xs text-sage">
          <th scope="col" className="pb-2 font-semibold">
            <span className="sr-only">{t.compareTitle}</span>
          </th>
          <th scope="col" className="pb-2 text-right font-semibold">
            {t.referencePrice}
          </th>
          <th scope="col" className="pb-2 text-right font-semibold">
            − {t.costsCol}
          </th>
          <th scope="col" className="pb-2 text-right font-semibold">
            = {t.yourNet}
          </th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {verdict.ranked.map((o, i) => {
          const isWinner = showVerdict && i === 0;
          const trap = showVerdict && trapIds.has(o.optionId);
          const fresh = o.quote ? freshness[o.quote.mandiId] : undefined;
          return (
            <tr key={o.optionId} className={`border-t border-line transition-colors ${isWinner ? "bg-forest-soft" : trap ? "bg-terracotta-soft/60" : ""}`}>
              <th scope="row" className="py-2.5 pr-2 pl-2 font-semibold">
                <span className="block">
                  {isWinner ? "✅ " : trap ? "⚠️ " : ""}
                  {optionDisplayName(o, t)}
                </span>
                <span className="block text-xs font-normal text-sage">
                  {distances[o.optionId] !== undefined ? `${distances[o.optionId]} ${t.km}` : ""}
                  {o.freight ? ` · 🚚 ${vehiclePlanText(o.freight.plan, t)}` : ""}
                  {o.payment ? (
                    <span className={`ml-1 font-semibold ${o.payment === "later" ? "text-terracotta-ink" : "text-forest"}`}>
                      {o.payment === "later" ? `⏳ ${t.paysLater}` : `💵 ${t.paysToday}`}
                    </span>
                  ) : null}
                  {trap ? <span className="ml-1 font-bold text-terracotta-ink">· {t.trapTag}</span> : null}
                  {fresh && fresh.level !== "FRESH" ? <span className="ml-1 font-semibold text-terracotta-ink">· {t.freshness[fresh.level]}</span> : null}
                </span>
              </th>
              <td className={`py-2.5 text-right ${trap ? "font-bold text-terracotta-ink" : ""}`}>{formatRupees(o.headlinePerQtl)}</td>
              <td className="py-2.5 text-right text-terracotta-ink">−{formatRupees(o.totalDeductionsPerQtl)}</td>
              <td className={`py-2.5 pr-2 text-right font-bold ${isWinner ? "text-forest" : ""}`}>{formatRupees(o.netPerQtl)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
