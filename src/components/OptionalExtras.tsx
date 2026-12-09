"use client";

import { useState } from "react";
import type { UiText } from "@/i18n";
import { EMPTY_BUYER, hasOffer, type FormState } from "@/lib/formState";
import { QUALITY_GRADES } from "@/schemas/domain";
import { FIELD } from "./app/layout";
import { BuyerOffers } from "./BuyerOffers";

type Extra = "grade" | "offer" | "pool";

interface Props {
  t: UiText;
  form: FormState;
  invalid: ReadonlySet<string>;
  onChange: (patch: Partial<FormState>) => void;
}

/** Grade, buyer offers and a shared truck: hidden behind pills until the farmer asks for them. */
export function OptionalExtras({ t, form, invalid, onChange }: Props) {
  const [opened, setOpened] = useState<ReadonlySet<Extra>>(new Set());

  // An optional section is shown when the farmer opened it, or when it already has a value
  // (e.g. filled in by voice or a scenario).
  const pricedBuyers = form.buyers.filter(hasOffer);
  const active: Record<Extra, boolean> = {
    grade: form.grade !== "FAQ",
    offer: form.buyers.length > 0,
    pool: form.poolOn,
  };
  const shown = (x: Extra) => opened.has(x) || active[x];

  function toggle(x: Extra) {
    const next = new Set(opened);
    if (shown(x)) {
      next.delete(x);
      if (x === "grade") onChange({ grade: "FAQ" });
      if (x === "offer") onChange({ buyers: [] });
      if (x === "pool") onChange({ poolOn: false });
    } else {
      next.add(x);
      if (x === "pool") onChange({ poolOn: true });
      if (x === "offer") onChange({ buyers: [EMPTY_BUYER] });
    }
    setOpened(next);
  }

  const extras: { id: Extra; label: string; activeLabel?: string }[] = [
    {
      id: "grade",
      label: t.grade,
      activeLabel: active.grade ? t.grades[form.grade] : undefined,
    },
    {
      id: "offer",
      label: t.buyersTitle,
      activeLabel:
        pricedBuyers.length === 1
          ? `${t.buyersTitle}: ₹${pricedBuyers[0]?.offer}${t.perQtl}`
          : pricedBuyers.length > 1
            ? `${t.buyersTitle} (${pricedBuyers.length})`
            : undefined,
    },
    { id: "pool", label: t.sharedTruck },
  ];

  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="text-xs font-bold tracking-wide text-sage uppercase">
        {t.optional}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {extras.map((x) => {
          const on = shown(x.id);
          return (
            <button
              key={x.id}
              type="button"
              aria-expanded={on}
              aria-controls={`extra-${x.id}`}
              onClick={() => toggle(x.id)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                on
                  ? "border-forest bg-forest-soft text-forest"
                  : "border-dashed border-sage/60 bg-card hover:border-forest"
              }`}
            >
              {on ? "✓" : "+"} {x.activeLabel ?? x.label}
            </button>
          );
        })}
      </div>

      {shown("grade") ? (
        <div
          id="extra-grade"
          className="animate-rise-in mt-3 rounded-2xl border border-line p-3"
        >
          <p className="font-semibold">{t.grade}</p>
          <div
            role="radiogroup"
            aria-label={t.grade}
            className="mt-2 flex flex-wrap gap-2"
          >
            {QUALITY_GRADES.map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={form.grade === g}
                onClick={() => onChange({ grade: g })}
                className={`min-h-11 rounded-full border px-3.5 text-sm font-semibold ${
                  form.grade === g
                    ? "border-forest bg-forest text-cream"
                    : "border-line bg-card hover:border-forest"
                }`}
              >
                {t.grades[g]}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-sage">{t.gradeIsEstimate}</p>
        </div>
      ) : null}

      {shown("offer") ? (
        <div id="extra-offer" className="mt-3">
          <BuyerOffers
            t={t}
            buyers={form.buyers}
            onChange={(buyers) => onChange({ buyers })}
          />
        </div>
      ) : null}

      {shown("pool") ? (
        <div
          id="extra-pool"
          className="animate-rise-in mt-3 rounded-2xl border border-line p-3"
        >
          <label htmlFor="pool" className="font-semibold">
            🚚 {t.poolSize}
          </label>
          <div className="relative mt-1.5 max-w-56">
            <input
              id="pool"
              inputMode="decimal"
              className={`${FIELD} text-lg pr-24`}
              value={form.pool}
              aria-invalid={invalid.has("sharedTruckPoolQtl")}
              onChange={(e) => onChange({ pool: e.target.value, poolOn: true })}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sage">
              {t.quintals}
            </span>
          </div>
          <p
            className={`mt-1.5 text-xs ${invalid.has("sharedTruckPoolQtl") ? "font-semibold text-terracotta-ink" : "text-sage"}`}
          >
            {invalid.has("sharedTruckPoolQtl")
              ? t.fixInputs
              : t.sharedTruckHint}
          </p>
        </div>
      ) : null}
    </div>
  );
}
