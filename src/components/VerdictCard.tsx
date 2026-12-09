import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import { formatDate, formatRupees } from "@/lib/format";
import type { Language } from "@/schemas/domain";
import type { UiText } from "./i18n";
import { Badge } from "./ui";

interface Props {
  t: UiText;
  language: Language;
  verdict: Verdict;
  /** AI-written headline, shown only when Gemini wrote one (the template headline would repeat the numbers). */
  aiHeadline?: string;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  distanceKm?: number;
  marketOrigin: "snapshot" | "live" | "mixed";
  fallbackReason?: string;
}

export function VerdictCard({ t, language, verdict, aiHeadline, freshness, distanceKm, marketOrigin, fallbackReason }: Props) {
  const { winner, localOfferCheck } = verdict;
  const trap = verdict.traps[0];
  // Show the oldest price date among the options being compared, matching the caution text.
  const compared = [winner, verdict.runnerUp].flatMap((r) => (r?.quote ? [r.quote] : []));
  const quote = [...compared].sort((a, b) => a.asOfDate.localeCompare(b.asOfDate))[0];
  const fresh = quote ? freshness[quote.mandiId] : undefined;

  return (
    <section id="verdict" aria-live="polite" className="scroll-mt-4 overflow-hidden rounded-2xl border-2 border-leaf-700 bg-white shadow-md">
      <div className="bg-leaf-700 px-4 py-3 text-white sm:px-5">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-90">{t.verdict}</p>
        <p className="text-2xl font-extrabold leading-tight sm:text-3xl">
          {winner.kind === "local" ? t.localOffer.split("(")[0] : winner.label}
        </p>
        {distanceKm !== undefined ? (
          <p className="text-sm opacity-90">
            {distanceKm} {t.km}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
          <div>
            <p className="text-sm font-semibold text-soil-900/70">{t.estNet}</p>
            <p className="text-4xl font-extrabold text-leaf-700">
              {formatRupees(winner.netPerQtl)}
              <span className="text-lg font-bold">{t.perQtl}</span>
            </p>
          </div>
          <p className="pb-1 text-xl font-bold">
            ≈ {formatRupees(winner.totalTakeHome)} <span className="text-base font-semibold">{t.inHand}</span>
          </p>
        </div>

        {aiHeadline ? <p className="text-base leading-relaxed">✨ {aiHeadline}</p> : null}

        {trap ? (
          <div className="rounded-xl border-2 border-chilli-600 bg-red-50 p-3">
            <p className="font-bold text-chilli-600">⚠️ {t.trap}</p>
            <p className="mt-1 text-base">
              <strong>{trap.label}</strong> {t.trapLine(formatRupees(trap.headlineAdvantagePerQtl), formatRupees(trap.netShortfallTotal))}
            </p>
          </div>
        ) : null}

        {localOfferCheck ? (
          <div
            className={`rounded-xl border-2 p-3 ${
              localOfferCheck.isOfferBetter ? "border-leaf-600 bg-green-50" : "border-turmeric-500 bg-amber-50"
            }`}
          >
            <p className="font-bold">🤝 {t.localCheck}</p>
            <p className="mt-1 text-base">
              {formatRupees(localOfferCheck.offerPerQtl)}
              {t.perQtl}: {localOfferCheck.isOfferBetter ? t.offerGood : t.offerLow}{" "}
              {!localOfferCheck.isOfferBetter ? (
                <strong>
                  {t.askAtLeast} {formatRupees(Math.ceil(localOfferCheck.breakEvenOfferPerQtl))}
                  {t.perQtl}
                </strong>
              ) : null}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {marketOrigin === "snapshot" ? <Badge tone="demo">ℹ️ {t.sourceDemo}</Badge> : <Badge>{t.sourceLive}</Badge>}
          {fallbackReason && fallbackReason !== "NO_API_KEY" ? <Badge tone="AGING">{t.liveFallback}</Badge> : null}
          {quote && fresh ? (
            <Badge tone={fresh.level}>
              {fresh.level === "STALE" ? "⚠️ " : ""}
              {t.freshness[fresh.level]} · {t.asOf} {formatDate(quote.asOfDate, language)} ({t.daysOld(fresh.ageDays)})
            </Badge>
          ) : null}
        </div>
      </div>
    </section>
  );
}
