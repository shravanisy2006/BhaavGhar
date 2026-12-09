"use client";

import { useState } from "react";
import type { OptionResult, Verdict } from "@/engine/types";
import { formatRupees } from "@/lib/format";
import { buildWaterfall, type WaterfallStep } from "@/lib/waterfall";
import type { UiText } from "./i18n";
import { optionName } from "./VerdictHero";

const DEDUCTION_COLOR: Record<string, string> = {
  freight: "bg-terracotta",
  gradeAdjustment: "bg-[#8a5a2b]",
  commission: "bg-[#d98b4f]",
  transitShrinkage: "bg-[#b9a27a]",
  hamali: "bg-[#e0a878]",
  mandiCess: "bg-[#c9b48c]",
};

function stepLabel(step: WaterfallStep, t: UiText): string {
  if (step.key === "headline") return t.advertised;
  if (step.key === "net") return t.yourNet;
  return t.deductions[step.key];
}

function Chart({
  option,
  role,
  axisMin,
  axisMax,
  t,
}: {
  option: OptionResult;
  role: "winner" | "trap" | "other";
  axisMin: number;
  axisMax: number;
  t: UiText;
}) {
  const steps = buildWaterfall(option);
  const span = axisMax - axisMin;
  const pct = (v: number) => `${(Math.max(0, v - axisMin) / span) * 100}%`;
  const netColor = role === "winner" ? "bg-forest" : role === "trap" ? "bg-terracotta-ink" : "bg-sage";

  return (
    <figure
      className={`flex flex-col gap-2 rounded-2xl border p-3 ${
        role === "winner" ? "border-forest/30 bg-forest-soft/40" : role === "trap" ? "border-terracotta/40 bg-terracotta-soft/60" : "border-line bg-parchment/60"
      }`}
    >
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="font-bold">
          {role === "winner" ? "✅ " : role === "trap" ? "⚠️ " : ""}
          {optionName(option, t)}
        </span>
        <span className={`text-sm font-extrabold tabular-nums ${role === "winner" ? "text-forest" : role === "trap" ? "text-terracotta-ink" : ""}`}>
          {formatRupees(option.netPerQtl)}
          {t.perQtl}
        </span>
      </figcaption>

      <div
        className="relative flex h-44 items-stretch gap-1 border-b border-dashed border-sage/50"
        role="img"
        aria-label={steps.map((s) => `${stepLabel(s, t)} ${s.kind === "deduction" ? "−" : ""}${formatRupees(s.amount)}`).join(", ")}
      >
        {steps.map((s, i) => {
          const isTotal = s.kind === "total";
          const color = s.key === "headline" ? "bg-sage/35" : s.key === "net" ? netColor : (DEDUCTION_COLOR[s.key] ?? "bg-terracotta");
          return (
            <div key={s.key} className="relative flex-1">
              <div
                className={`wf-bar animate-rise-in absolute inset-x-0 rounded-t-md ${isTotal ? "" : "rounded-b-md"} ${color}`}
                style={{ bottom: isTotal ? "0%" : pct(s.from), height: `calc(${pct(s.to)} - ${isTotal ? "0%" : pct(s.from)})`, minHeight: 3, animationDelay: `${i * 90}ms` }}
              />
              <span
                className={`wf-bar absolute inset-x-0 text-center text-[10px] leading-tight font-bold tabular-nums ${s.kind === "deduction" ? "text-terracotta-ink" : ""}`}
                style={{ bottom: `calc(${pct(s.to)} + 2px)` }}
              >
                {s.kind === "deduction" ? "−" : ""}
                {formatRupees(s.amount)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-1">
        {steps.map((s) => (
          <span key={s.key} className="flex-1 text-center text-[10px] leading-tight break-words text-sage">
            {stepLabel(s, t)}
          </span>
        ))}
      </div>
    </figure>
  );
}

export function Waterfall({ t, verdict }: { t: UiText; verdict: Verdict }) {
  const { winner, ranked } = verdict;
  const defaultId = verdict.traps[0]?.optionId ?? verdict.runnerUp?.optionId;
  const [chosen, setChosen] = useState<string | undefined>(undefined);
  const others = ranked.filter((r) => r.optionId !== winner.optionId);
  const compare = others.find((r) => r.optionId === chosen) ?? others.find((r) => r.optionId === defaultId);
  const trapIds = new Set(verdict.traps.map((tr) => tr.optionId));

  // Shared scale for both charts, starting above ₹0 so the costs are visible.
  const shown = compare ? [winner, compare] : [winner];
  const minNet = Math.min(...shown.map((o) => o.netPerQtl));
  const axisMax = Math.max(...shown.map((o) => o.headlinePerQtl)) * 1.06;
  const axisMin = Math.max(0, Math.floor((minNet - 0.6 * (axisMax - minNet)) / 50) * 50);

  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-display text-xl font-bold">{t.waterfallTitle}</h2>
      <p className="mt-1 text-sm text-sage">{t.waterfallHint}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Chart option={winner} role="winner" axisMin={axisMin} axisMax={axisMax} t={t} />
        {compare ? (
          <Chart key={compare.optionId} option={compare} role={trapIds.has(compare.optionId) ? "trap" : "other"} axisMin={axisMin} axisMax={axisMax} t={t} />
        ) : null}
      </div>
      <p className="mt-2 text-[11px] text-sage">
        {t.axisNote} ({formatRupees(axisMin)})
      </p>

      {others.length > 1 ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold tracking-wide text-sage uppercase">{t.compareWith}</p>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => {
              const active = o.optionId === compare?.optionId;
              return (
                <button
                  key={o.optionId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChosen(o.optionId)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                    active ? "border-ink bg-ink text-cream" : "border-line bg-card hover:border-sage"
                  }`}
                >
                  <span className="block font-semibold">
                    {trapIds.has(o.optionId) ? "⚠️ " : ""}
                    {optionName(o, t)}
                  </span>
                  <span className="block text-xs tabular-nums opacity-80">
                    {formatRupees(o.headlinePerQtl)} → {formatRupees(o.netPerQtl)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
