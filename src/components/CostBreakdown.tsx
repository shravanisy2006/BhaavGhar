"use client";

import { headlineTrap } from "@/lib/verdictData";
import { useState } from "react";
import type { Verdict } from "@/engine/types";
import { formatRupees } from "@/lib/format";
import { buildWaterfall, type WaterfallStep } from "@/lib/waterfall";
import { type UiText, optionDisplayName } from "@/i18n";

const COST_COLOR: Record<string, string> = {
  freight: "bg-terracotta",
  gradeAdjustment: "bg-[#8a5a2b]",
  commission: "bg-[#d98b4f]",
  transitShrinkage: "bg-[#b9a27a]",
  hamali: "bg-[#e0a878]",
  mandiCess: "bg-[#c9b48c]",
};

interface Props {
  t: UiText;
  verdict: Verdict;
}

/** One breakdown chart: the selected market's price, cost by cost, down to its net. */
export function CostBreakdown({ t, verdict }: Props) {
  const { winner, ranked } = verdict;
  const trapIds = new Set(verdict.traps.map((tr) => tr.optionId));
  // Open on the trap when there is one: that's the price worth taking apart.
  const defaultId = headlineTrap(verdict)?.optionId ?? winner.optionId;
  const [chosen, setChosen] = useState<string | undefined>(undefined);
  const selected = ranked.find((r) => r.optionId === chosen) ?? ranked.find((r) => r.optionId === defaultId) ?? winner;

  const steps = buildWaterfall(selected);
  const axisMax = Math.max(selected.headlinePerQtl, winner.netPerQtl) * 1.05;
  const lowest = Math.min(selected.netPerQtl, winner.netPerQtl);
  const axisMin = Math.max(0, Math.floor((lowest - 0.6 * (axisMax - lowest)) / 50) * 50);
  const pct = (v: number) => (Math.max(0, v - axisMin) / (axisMax - axisMin)) * 100;
  const label = (s: WaterfallStep) => (s.key === "headline" ? t.advertised : s.key === "net" ? t.yourNet : t.deductions[s.key]);
  const isWinner = selected.optionId === winner.optionId;
  const isTrap = trapIds.has(selected.optionId);

  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-display text-xl font-bold">{t.compareTitle}</h2>
      <p className="mt-1 text-sm text-sage">{t.compareHint}</p>

      <div role="radiogroup" aria-label={t.compareTitle} className="mt-3 flex flex-wrap gap-2">
        {ranked.map((o) => {
          const active = o.optionId === selected.optionId;
          return (
            <button
              key={o.optionId}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setChosen(o.optionId)}
              className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                active ? "border-ink bg-ink text-cream" : "border-line bg-card hover:border-sage"
              }`}
            >
              {o.optionId === winner.optionId ? "✅ " : trapIds.has(o.optionId) ? "⚠️ " : ""}
              {optionDisplayName(o, t)}
            </button>
          );
        })}
      </div>

      {/* One breakdown: the selected market's price, cost by cost, down to its net */}
      <figure className={`mt-4 rounded-2xl border p-3 ${isTrap ? "border-terracotta/40 bg-terracotta-soft/50" : "border-line bg-parchment/50"}`}>
        <figcaption className="flex items-baseline justify-between gap-2 font-bold">
          <span>{optionDisplayName(selected, t)}</span>
          <span className={`tabular-nums ${isWinner ? "text-forest" : isTrap ? "text-terracotta-ink" : ""}`}>
            {formatRupees(selected.netPerQtl)}
            {t.perQtl}
          </span>
        </figcaption>
        {!isWinner ? (
          <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-forest">
            <span className="inline-block w-6 border-t-2 border-dashed border-forest" aria-hidden="true" />
            {t.bestNetLine(optionDisplayName(winner, t))} {formatRupees(winner.netPerQtl)}
            {t.perQtl}
          </p>
        ) : null}
        <div
          className="relative mt-6 flex h-44 gap-1 border-b border-sage/40"
          role="img"
          aria-label={steps.map((s) => `${label(s)} ${s.kind === "deduction" ? "−" : ""}${formatRupees(s.amount)}`).join(", ")}
        >
          {!isWinner ? (
            <div className="wf-bar pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-forest" style={{ bottom: `${pct(winner.netPerQtl)}%` }} />
          ) : null}
          {steps.map((s, i) => {
            const bottom = s.kind === "total" ? 0 : pct(s.from);
            const color = s.key === "headline" ? "bg-sage/35" : s.key === "net" ? (isWinner ? "bg-forest" : isTrap ? "bg-terracotta-ink" : "bg-sage") : (COST_COLOR[s.key] ?? "bg-terracotta");
            return (
              <div key={s.key} className="relative flex-1">
                <div
                  className={`wf-bar animate-rise-in absolute inset-x-0 rounded-md ${color}`}
                  style={{ bottom: `${bottom}%`, height: `${Math.max(1.5, pct(s.to) - bottom)}%`, animationDelay: `${i * 80}ms` }}
                />
                <span
                  className={`wf-bar absolute inset-x-0 text-center text-[11px] leading-tight font-bold tabular-nums ${s.kind === "deduction" ? "text-terracotta-ink" : ""}`}
                  style={{ bottom: `calc(${pct(s.to)}% + 2px)` }}
                >
                  {s.kind === "deduction" ? "−" : ""}
                  {formatRupees(s.amount)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex gap-1">
          {steps.map((s) => (
            <span key={s.key} className="flex-1 text-center text-[11px] leading-tight break-words text-sage">
              {label(s)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-sage">{t.axisNote(formatRupees(axisMin))}</p>
      </figure>
    </section>
  );
}
