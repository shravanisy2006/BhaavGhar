"use client";

import type { Verdict } from "@/engine/types";
import { flipProximity } from "@/lib/flipGauge";
import { formatNumber } from "@/lib/format";
import type { CostAssumptions } from "@/schemas/domain";
import type { UiText } from "./i18n";
import { flipPhrase, formatFlipValue, optionName } from "./VerdictHero";

type Key = keyof CostAssumptions;

/** Slider ranges: realistic for Maharashtra, and inside the engine's validated limits. */
export const SLIDER_RANGES: Readonly<Record<Key, { min: number; max: number; step: number; unit: "₹" | "%" | "qtl" }>> = {
  vehicleRatePerKm: { min: 10, max: 100, step: 1, unit: "₹" },
  tripFixedCost: { min: 0, max: 5000, step: 100, unit: "₹" },
  vehicleCapacityQtl: { min: 20, max: 250, step: 5, unit: "qtl" },
  hamaliPerQtl: { min: 0, max: 80, step: 1, unit: "₹" },
  commissionPct: { min: 0, max: 8, step: 0.25, unit: "%" },
  mandiCessPct: { min: 0, max: 3, step: 0.05, unit: "%" },
  transitShrinkagePct: { min: 0, max: 8, step: 0.25, unit: "%" },
};

const ORDER: readonly Key[] = [
  "vehicleRatePerKm",
  "tripFixedCost",
  "vehicleCapacityQtl",
  "hamaliPerQtl",
  "commissionPct",
  "mandiCessPct",
  "transitShrinkagePct",
];

interface Props {
  t: UiText;
  costs: CostAssumptions;
  defaults: CostAssumptions;
  verdict?: Verdict;
  onChange: (patch: Partial<CostAssumptions>) => void;
  onReset: () => void;
}

export function CostSliders({ t, costs, defaults, verdict, onChange, onReset }: Props) {
  const display = (key: Key, v: number) => {
    const r = SLIDER_RANGES[key];
    const n = formatNumber(v, 2);
    return r.unit === "₹" ? `₹${n}` : r.unit === "%" ? `${n}%` : `${n} ${t.qtl}`;
  };
  const changed = ORDER.some((k) => costs[k] !== defaults[k]);
  const runner = verdict?.runnerUp;

  return (
    <details open className="group rounded-3xl border border-line bg-card p-5 shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
        <span className="font-display text-xl font-bold">⚙️ {t.assumptions}</span>
        <span className="text-sage transition-transform group-open:rotate-180" aria-hidden="true">
          ▾
        </span>
      </summary>
      <p className="mt-1 mb-4 text-sm text-sage">{t.assumptionsHint}</p>

      <div className="flex flex-col gap-4">
        {ORDER.map((key) => {
          const r = SLIDER_RANGES[key];
          const id = `slider-${key}`;
          const flip = verdict?.flipPoints.find((f) => f.parameter === key);
          const gauge = flip ? flipProximity({ currentValue: costs[key], thresholdValue: flip.thresholdValue }, r) : undefined;
          return (
            <div
              key={key}
              className={`relative rounded-2xl px-3 py-2 transition-colors ${gauge?.isNear ? "bg-terracotta-soft ring-1 ring-terracotta/50" : ""}`}
            >
              {gauge?.isNear ? (
                // Separate overlay so the pulse can restart without remounting the slider mid-drag.
                <span aria-hidden="true" className="animate-flip-pulse pointer-events-none absolute inset-0 rounded-2xl" />
              ) : null}
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={id} className="text-sm font-semibold">
                  {t.sliders[key]}
                </label>
                <output htmlFor={id} className={`text-base font-bold tabular-nums ${costs[key] !== defaults[key] ? "text-terracotta-ink" : ""}`}>
                  {display(key, costs[key])}
                </output>
              </div>
              <div className="relative">
                <input
                  id={id}
                  type="range"
                  min={r.min}
                  max={r.max}
                  step={r.step}
                  value={costs[key]}
                  aria-describedby={gauge ? `${id}-flip` : undefined}
                  onChange={(e) => onChange({ [key]: Number(e.target.value) })}
                  className="bg-range w-full"
                />
                {gauge && flip ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 h-5 w-0.5 -translate-y-1/2 rounded bg-terracotta"
                    style={{ left: `calc(12px + (100% - 24px) * ${gauge.markerPct / 100})` }}
                  />
                ) : null}
              </div>
              {gauge && flip && runner ? (
                <p id={`${id}-flip`} className={`text-xs ${gauge.isNear ? "font-bold text-terracotta-ink" : "text-sage"}`}>
                  🔁 {gauge.isNear ? `${t.flipNear}: ` : ""}
                  {t.winsIf(optionName(runner, t))} {flipPhrase(flip, t)}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {verdict && runner && verdict.flipPoints.some((f) => f.kind === "discrete") ? (
        <ul className="mt-3 flex flex-col gap-1 rounded-2xl bg-parchment p-3 text-sm">
          {verdict.flipPoints
            .filter((f) => f.kind === "discrete")
            .map((f) => (
              <li key={`${f.parameter}-${f.runnerUpWinsWhen}`}>
                🔁 {t.winsIf(optionName(runner, t))} {t.flipParams[f.parameter]}:{" "}
                <strong>{f.runnerUpWinsWhen === "above" ? t.flipAtLeast(formatFlipValue(f, t)) : t.flipAtMost(formatFlipValue(f, t))}</strong>
              </li>
            ))}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={onReset}
        disabled={!changed}
        className="mt-4 min-h-11 rounded-xl border border-line px-4 font-semibold hover:border-sage disabled:opacity-40"
      >
        ↺ {t.reset}
      </button>
    </details>
  );
}
