import { formatNumber } from "@/lib/format";
import type { CostAssumptions } from "@/schemas/domain";
import type { UiText } from "./i18n";
import { Card } from "./ui";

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
  onChange: (patch: Partial<CostAssumptions>) => void;
  onReset: () => void;
}

export function CostSliders({ t, costs, defaults, onChange, onReset }: Props) {
  const display = (key: Key, v: number) => {
    const r = SLIDER_RANGES[key];
    const n = formatNumber(v, 2);
    return r.unit === "₹" ? `₹${n}` : r.unit === "%" ? `${n}%` : `${n} ${t.qtl}`;
  };
  const changed = ORDER.some((k) => costs[k] !== defaults[k]);

  return (
    <Card title={`⚙️ ${t.assumptions}`}>
      <p className="mb-4 text-sm text-soil-900/70">{t.assumptionsHint}</p>
      <div className="flex flex-col gap-5">
        {ORDER.map((key) => {
          const r = SLIDER_RANGES[key];
          const id = `slider-${key}`;
          return (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={id} className="text-sm font-semibold">
                  {t.sliders[key]}
                </label>
                <output htmlFor={id} className={`text-base font-bold ${costs[key] !== defaults[key] ? "text-turmeric-500" : ""}`}>
                  {display(key, costs[key])}
                </output>
              </div>
              <input
                id={id}
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={costs[key]}
                onChange={(e) => onChange({ [key]: Number(e.target.value) })}
                className="h-8 w-full accent-leaf-700"
              />
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onReset}
        disabled={!changed}
        className="mt-4 min-h-11 rounded-xl border-2 border-soil-900/20 px-4 font-semibold disabled:opacity-40"
      >
        ↺ {t.reset}
      </button>
    </Card>
  );
}
