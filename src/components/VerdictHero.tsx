"use client";

import { headlineTrap } from "@/lib/verdictData";
import { useCallback } from "react";
import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import { primaryFlip } from "@/lib/flipGauge";
import { formatRupees } from "@/lib/format";
import { AnimatedNumber } from "./AnimatedNumber";
import { type UiText, optionDisplayName } from "@/i18n";
import { flipSentence, vehiclePlanText } from "./labels";

interface Props {
  t: UiText;
  verdict: Verdict;
  distances: Readonly<Record<string, number>>;
  freshness: Readonly<Record<string, FreshnessInfo>>;
}

/** The one answer: where to sell, what it pays, what it beats, and what would change it. */
export function VerdictHero({ t, verdict, distances, freshness }: Props) {
  const { winner, runnerUp, localOfferCheck, marginVsRunnerUp } = verdict;
  const trap = headlineTrap(verdict);
  const flip = primaryFlip(verdict);
  const rupees = useCallback((n: number) => formatRupees(n), []);

  const lines: { key: string; tone: "trap" | "good" | "plain"; text: string }[] = [];
  if (trap) {
    lines.push({
      key: "trap",
      tone: "trap",
      text: `⚠️ ${t.trapGain(optionDisplayName(trap, t), formatRupees(trap.headlineAdvantagePerQtl), formatRupees(trap.netShortfallTotal))}`,
    });
  } else if (runnerUp && marginVsRunnerUp && runnerUp.kind !== "local") {
    lines.push({ key: "gain", tone: "good", text: `↑ ${t.gainOver(formatRupees(marginVsRunnerUp.total), optionDisplayName(runnerUp, t))}` });
  }
  if (localOfferCheck) {
    const buyerOption = verdict.ranked.find((r) => r.optionId === localOfferCheck.buyerId);
    const buyer = buyerOption ? optionDisplayName(buyerOption, t) : t.localBuyer;
    lines.push(
      localOfferCheck.isOfferBetter
        ? { key: "local", tone: "good", text: `🤝 ${t.localGood(buyer, formatRupees(localOfferCheck.offerPerQtl))}` }
        : {
            key: "local",
            tone: "trap",
            text: `🤝 ${t.localLow(buyer, formatRupees(localOfferCheck.offerPerQtl), formatRupees(Math.ceil(localOfferCheck.breakEvenOfferPerQtl)))}`,
          },
    );
  }
  if (winner.kind === "local" && winner.payment === "later") {
    lines.push({ key: "pay", tone: "trap", text: `⏳ ${t.paysLaterWarning(optionDisplayName(winner, t))}` });
  }
  // A stale winning price gets a bold warning instead of being hidden (all snapshot prices age).
  const fresh = winner.quote ? freshness[winner.quote.mandiId] : undefined;

  return (
    // Keyed by winner: when the answer flips, the card remounts and pulses once more.
    <section
      key={winner.optionId}
      id="verdict"
      aria-live="polite"
      className="animate-flip-pulse scroll-mt-4 overflow-hidden rounded-3xl border border-line bg-card shadow-[0_10px_30px_-12px_rgba(30,86,49,0.35)]"
    >
      <div className="bg-forest px-5 pt-4 pb-5 text-cream">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-[0.16em] uppercase opacity-85">{t.verdict}</p>
          <span className="rounded-full bg-cream/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide">{t.estimateTag}</span>
        </div>
        <p className="font-display mt-1 text-3xl leading-tight font-bold sm:text-4xl">
          {optionDisplayName(winner, t)}
          {distances[winner.optionId] !== undefined ? (
            <span className="ml-2 align-middle text-base font-normal opacity-80">
              · {distances[winner.optionId]} {t.km}
            </span>
          ) : null}
        </p>
        {winner.freight ? <p className="mt-0.5 text-sm opacity-85">🚚 {vehiclePlanText(winner.freight.plan, t)}</p> : null}
        <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-1">
          <p className="text-5xl leading-none font-extrabold tabular-nums">
            <AnimatedNumber value={winner.netPerQtl} format={rupees} />
            <span className="text-lg font-bold opacity-90">{t.perQtl}</span>
          </p>
          <p className="pb-1 text-lg font-semibold tabular-nums">
            ≈ <AnimatedNumber value={winner.totalTakeHome} format={rupees} /> {t.inHand}
          </p>
        </div>
      </div>

      {fresh?.level === "STALE" ? (
        <p role="alert" className="border-b border-terracotta/40 bg-terracotta-soft px-5 py-3 font-bold text-terracotta-ink">
          ⚠️ {t.staleWinner(fresh.ageDays)}
        </p>
      ) : null}
      <div className="flex flex-col gap-2.5 p-5 text-base">
        {lines.map((l) => (
          <p
            key={l.key}
            className={`animate-rise-in rounded-xl px-3 py-2 ${
              l.tone === "trap" ? "bg-terracotta-soft text-ink" : l.tone === "good" ? "bg-forest-soft text-ink" : ""
            }`}
          >
            {l.text}
          </p>
        ))}
        {flip && runnerUp ? (
          <p className="rounded-xl border border-dashed border-sage/50 px-3 py-2">
            <span className="font-bold text-sage">🔁</span> {flipSentence(flip, optionDisplayName(runnerUp, t), t)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
