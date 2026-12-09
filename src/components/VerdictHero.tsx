"use client";

import { useCallback } from "react";
import type { FlipPoint, OptionResult, Verdict } from "@/engine/types";
import { primaryFlip } from "@/lib/flipGauge";
import { formatNumber, formatRupees } from "@/lib/format";
import { AnimatedNumber } from "./AnimatedNumber";
import type { UiText } from "./i18n";

export function optionName(o: Pick<OptionResult, "kind" | "label">, t: UiText): string {
  return o.kind === "local" ? t.localOffer.split("(")[0]?.trim() ?? o.label : o.label;
}

export function formatFlipValue(f: FlipPoint, t: UiText): string {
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

export function flipPhrase(f: FlipPoint, t: UiText): string {
  const v = formatFlipValue(f, t);
  if (f.kind === "discrete") return f.runnerUpWinsWhen === "above" ? t.flipAtLeast(v) : t.flipAtMost(v);
  return f.runnerUpWinsWhen === "below" ? t.flipBelow(v) : t.flipAbove(v);
}

interface Props {
  t: UiText;
  verdict: Verdict;
  distances: Readonly<Record<string, number>>;
  aiHeadline?: string;
}

export function VerdictHero({ t, verdict, distances, aiHeadline }: Props) {
  const { winner, runnerUp, localOfferCheck } = verdict;
  const trap = verdict.traps[0];
  const flip = primaryFlip(verdict);
  const rupees = useCallback((n: number) => formatRupees(n), []);

  // Rows for the head-to-head: winner, the trap (or runner-up), and the local offer.
  const rows = [winner];
  const challenger = verdict.ranked.find((r) => r.optionId === trap?.optionId) ?? runnerUp;
  if (challenger) rows.push(challenger);
  const local = verdict.ranked.find((r) => r.kind === "local");
  if (local && !rows.includes(local)) rows.push(local);

  return (
    // Keyed by winner: when the answer flips, the card remounts and pulses.
    <section
      key={winner.optionId}
      id="verdict"
      aria-live="polite"
      className="animate-flip-pulse scroll-mt-4 overflow-hidden rounded-3xl border border-line bg-card shadow-[0_10px_30px_-12px_rgba(30,86,49,0.35)]"
    >
      <div className="relative bg-forest px-5 pt-4 pb-5 text-cream">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-85">{t.verdict}</p>
          <span className="rounded-full bg-cream/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide">{t.estimateTag}</span>
        </div>
        <p className="font-display mt-1 text-3xl leading-tight font-bold sm:text-4xl">{optionName(winner, t)}</p>
        {distances[winner.optionId] !== undefined ? (
          <p className="text-sm opacity-85">
            {distances[winner.optionId]} {t.km}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-1">
          <p className="text-5xl leading-none font-extrabold tabular-nums">
            <AnimatedNumber value={winner.netPerQtl} format={rupees} />
            <span className="text-lg font-bold opacity-90">{t.perQtl}</span>
          </p>
          <p className="pb-1 text-lg font-semibold tabular-nums">
            ≈ <AnimatedNumber value={winner.totalTakeHome} format={rupees} /> {t.inHand}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5">
        {aiHeadline ? <p className="text-base leading-relaxed">✨ {aiHeadline}</p> : null}

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-sage">
              <th scope="col" className="pb-1 font-semibold">{t.option}</th>
              <th scope="col" className="pb-1 text-right font-semibold">{t.referencePrice}</th>
              <th scope="col" className="pb-1 text-right font-semibold">
                {t.yourNet} <span className="rounded bg-parchment px-1 text-[10px]">{t.estimateTag}</span>
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((r) => {
              const isWinner = r === winner;
              const isTrap = r.optionId === trap?.optionId;
              return (
                <tr key={r.optionId} className={`border-t border-line ${isTrap ? "bg-terracotta-soft" : ""}`}>
                  <th scope="row" className="py-2 pr-2 font-semibold">
                    {isWinner ? "✅ " : isTrap ? "⚠️ " : ""}
                    {optionName(r, t)}
                  </th>
                  <td className={`py-2 text-right ${isTrap ? "font-bold text-terracotta-ink" : ""}`}>{formatRupees(r.headlinePerQtl)}</td>
                  <td className={`py-2 text-right font-bold ${isWinner ? "text-forest" : isTrap ? "text-terracotta-ink" : ""}`}>
                    {formatRupees(r.netPerQtl)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {trap ? (
          <div className="animate-rise-in rounded-2xl border border-terracotta/50 bg-terracotta-soft p-3.5">
            <p className="text-sm font-bold tracking-wide text-terracotta-ink uppercase">⚠️ {t.trap}</p>
            <p className="mt-1 text-base">
              <strong>{trap.label}</strong> {t.trapLine(formatRupees(trap.headlineAdvantagePerQtl), formatRupees(trap.netShortfallTotal))}
            </p>
          </div>
        ) : null}

        {localOfferCheck ? (
          <div
            className={`rounded-2xl border p-3.5 ${
              localOfferCheck.isOfferBetter ? "border-forest/40 bg-forest-soft" : "border-terracotta/40 bg-terracotta-soft"
            }`}
          >
            <p className="text-sm font-bold tracking-wide uppercase">🤝 {t.localCheck}</p>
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

        {flip && runnerUp ? (
          <div className="flex items-start gap-3 rounded-2xl border border-dashed border-sage/50 bg-parchment p-3.5">
            <span className="text-xl" aria-hidden="true">
              🔁
            </span>
            <div>
              <p className="text-sm font-bold tracking-wide text-sage uppercase">{t.flipPoint}</p>
              <p className="text-base">
                {t.winsIf(optionName(runnerUp, t))} <strong>{t.flipParams[flip.parameter]}</strong>:{" "}
                <strong className="text-terracotta-ink">{flipPhrase(flip, t)}</strong>
                {flip.runnerUpFreightPerQtlAtThreshold !== undefined ? (
                  <span className="text-sage">
                    {" "}
                    (≈ {formatRupees(flip.runnerUpFreightPerQtlAtThreshold)}
                    {t.perQtl})
                  </span>
                ) : null}
              </p>
              {verdict.flipPoints.length > 1 ? <p className="mt-1 text-xs text-sage">{t.moreFlips(verdict.flipPoints.length - 1)}</p> : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
