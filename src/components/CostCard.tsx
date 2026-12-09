"use client";

import type { FlipPoint, Verdict } from "@/engine/types";
import { flipProximity } from "@/lib/flipGauge";
import { formatNumber } from "@/lib/format";
import { splitCommissionCess } from "@/lib/formState";
import type { CostAssumptions } from "@/schemas/domain";
import type { UiText } from "./i18n";
import { flipSentence, optionName } from "./labels";

interface Range {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/** Slider ranges: realistic for Maharashtra and inside the engine's validated limits. */
const RANGES = {
  vehicleRatePerKm: { min: 10, max: 100, step: 1 },
  hamaliPerQtl: { min: 0, max: 80, step: 1 },
  commissionCess: { min: 0, max: 10, step: 0.25 },
  tripFixedCost: { min: 0, max: 5000, step: 100 },
  vehicleCapacityQtl: { min: 20, max: 250, step: 5 },
  transitShrinkagePct: { min: 0, max: 8, step: 0.25 },
  waitingCharge: { min: 0, max: 3000, step: 100 },
} as const satisfies Record<string, Range>;

interface SliderProps {
  id: string;
  label: string;
  valueText: string;
  note?: string;
  value: number;
  range: Range;
  changed: boolean;
  onChange: (v: number) => void;
  /** Flip point on this slider's own scale, with the sentence to show when near. */
  flip?: { threshold: number; sentence: string };
  flipNearLabel: string;
}

function Slider({ id, label, valueText, note, value, range, changed, onChange, flip, flipNearLabel }: SliderProps) {
  const gauge = flip ? flipProximity({ currentValue: value, thresholdValue: flip.threshold }, range) : undefined;
  return (
    <div className={`relative rounded-2xl px-3 py-2 transition-colors ${gauge?.isNear ? "bg-terracotta-soft ring-1 ring-terracotta/50" : ""}`}>
      {gauge?.isNear ? (
        // Separate overlay so the pulse can replay without remounting the slider mid-drag.
        <span aria-hidden="true" className="animate-flip-pulse pointer-events-none absolute inset-0 rounded-2xl" />
      ) : null}
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <output htmlFor={id} className={`text-lg font-bold tabular-nums ${changed ? "text-terracotta-ink" : ""}`}>
          {valueText}
        </output>
      </div>
      <div className="relative">
        <input
          id={id}
          type="range"
          min={range.min}
          max={range.max}
          step={range.step}
          value={value}
          aria-valuetext={valueText}
          onChange={(e) => onChange(Number(e.target.value))}
          className="bg-range w-full"
        />
        {gauge ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-5 w-0.5 -translate-y-1/2 rounded bg-terracotta/70"
            style={{ left: `calc(12px + (100% - 24px) * ${gauge.markerPct / 100})` }}
          />
        ) : null}
      </div>
      {note ? <p className="text-xs text-sage">{note}</p> : null}
      {gauge?.isNear && flip ? (
        <p className="text-xs font-bold text-terracotta-ink" role="status">
          🔁 {flipNearLabel} {flip.sentence}
        </p>
      ) : null}
    </div>
  );
}

interface Props {
  t: UiText;
  costs: CostAssumptions;
  defaults: CostAssumptions;
  verdict?: Verdict;
  onChange: (patch: Partial<CostAssumptions>) => void;
  onReset: () => void;
  /** Mandis in the comparison, for the "busy mandi" toggles. */
  mandis: readonly { id: string; label: string }[];
  busyIds: readonly string[];
  waitingCharge: number;
  onBusyChange: (ids: string[]) => void;
  onWaitingChange: (charge: number) => void;
}

export function CostCard({ t, costs, defaults, verdict, onChange, onReset, mandis, busyIds, waitingCharge, onBusyChange, onWaitingChange }: Props) {
  const runner = verdict?.runnerUp;
  const flipFor = (p: FlipPoint["parameter"], offset = 0) => {
    const f = verdict?.flipPoints.find((x) => x.parameter === p && x.kind === "continuous");
    return f && runner ? { threshold: f.thresholdValue + offset, sentence: flipSentence(f, optionName(runner, t), t) } : undefined;
  };
  const commissionCess = costs.commissionPct + costs.mandiCessPct;
  const pct = (v: number) => `${formatNumber(v, 2)}%`;
  const anyChanged = (Object.keys(costs) as (keyof CostAssumptions)[]).some((k) => costs[k] !== defaults[k]);

  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-bold">{t.costsTitle}</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!anyChanged}
          className="min-h-10 rounded-full border border-line px-3 text-sm font-semibold hover:border-sage disabled:opacity-40"
        >
          ↺ {t.resetDefaults}
        </button>
      </div>
      <p className="mt-1 mb-3 text-sm text-sage">{t.costsHint}</p>

      <div className="flex flex-col gap-2">
        <Slider
          id="cost-truck"
          label={t.truckHire}
          valueText={`₹${formatNumber(costs.vehicleRatePerKm)}/${t.km}`}
          note={t.truckHireNote}
          value={costs.vehicleRatePerKm}
          range={RANGES.vehicleRatePerKm}
          changed={costs.vehicleRatePerKm !== defaults.vehicleRatePerKm}
          onChange={(v) => onChange({ vehicleRatePerKm: v })}
          flip={flipFor("vehicleRatePerKm")}
          flipNearLabel={t.flipNear}
        />
        <Slider
          id="cost-hamali"
          label={t.hamali}
          valueText={`₹${formatNumber(costs.hamaliPerQtl)}${t.perQtl}`}
          value={costs.hamaliPerQtl}
          range={RANGES.hamaliPerQtl}
          changed={costs.hamaliPerQtl !== defaults.hamaliPerQtl}
          onChange={(v) => onChange({ hamaliPerQtl: v })}
          flip={flipFor("hamaliPerQtl")}
          flipNearLabel={t.flipNear}
        />
        <Slider
          id="cost-commission"
          label={t.commissionCess}
          valueText={pct(commissionCess)}
          note={t.cessIncluded(pct(costs.mandiCessPct))}
          value={commissionCess}
          range={RANGES.commissionCess}
          changed={commissionCess !== defaults.commissionPct + defaults.mandiCessPct}
          onChange={(v) => onChange(splitCommissionCess(v, defaults.mandiCessPct))}
          flip={flipFor("commissionPct", costs.mandiCessPct)}
          flipNearLabel={t.flipNear}
        />
      </div>

      <details className="group mt-3 rounded-2xl border border-line">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-3 font-semibold">
          {t.moreCosts}
          <span className="text-sage transition-transform group-open:rotate-180" aria-hidden="true">
            ▾
          </span>
        </summary>
        <div className="flex flex-col gap-2 px-1 pb-2">
          <Slider
            id="cost-trip"
            label={t.tripFixedCost}
            valueText={`₹${formatNumber(costs.tripFixedCost)}`}
            value={costs.tripFixedCost}
            range={RANGES.tripFixedCost}
            changed={costs.tripFixedCost !== defaults.tripFixedCost}
            onChange={(v) => onChange({ tripFixedCost: v })}
            flip={flipFor("tripFixedCost")}
            flipNearLabel={t.flipNear}
          />
          <Slider
            id="cost-capacity"
            label={t.vehicleCapacity}
            valueText={`${formatNumber(costs.vehicleCapacityQtl)} ${t.quintals}`}
            value={costs.vehicleCapacityQtl}
            range={RANGES.vehicleCapacityQtl}
            changed={costs.vehicleCapacityQtl !== defaults.vehicleCapacityQtl}
            onChange={(v) => onChange({ vehicleCapacityQtl: v })}
            flipNearLabel={t.flipNear}
          />
          <Slider
            id="cost-shrink"
            label={t.shrinkage}
            valueText={pct(costs.transitShrinkagePct)}
            value={costs.transitShrinkagePct}
            range={RANGES.transitShrinkagePct}
            changed={costs.transitShrinkagePct !== defaults.transitShrinkagePct}
            onChange={(v) => onChange({ transitShrinkagePct: v })}
            flip={flipFor("transitShrinkagePct")}
            flipNearLabel={t.flipNear}
          />
        </div>
      </details>

      {mandis.length ? (
        <div className="mt-3 rounded-2xl border border-line p-3">
          <p className="font-semibold">⏱️ {t.busyTitle}</p>
          <p className="text-xs text-sage">{t.busyHint}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {mandis.map((m) => {
              const on = busyIds.includes(m.id);
              return (
                <li key={m.id}>
                  <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 hover:bg-parchment">
                    <span className="font-medium">{m.label}</span>
                    <span className="flex items-center gap-2 text-sm text-sage">
                      {t.busyToggle}
                      <input
                        type="checkbox"
                        className="size-6 accent-terracotta"
                        checked={on}
                        onChange={(e) => onBusyChange(e.target.checked ? [...busyIds, m.id] : busyIds.filter((id) => id !== m.id))}
                      />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {busyIds.length ? (
            <Slider
              id="cost-waiting"
              label={t.waitingCharge}
              valueText={`₹${formatNumber(waitingCharge)}`}
              value={waitingCharge}
              range={RANGES.waitingCharge}
              changed={waitingCharge !== 800}
              onChange={onWaitingChange}
              flipNearLabel={t.flipNear}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
