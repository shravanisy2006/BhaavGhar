"use client";

import type { ReactNode } from "react";
import type { IntentResult } from "@/ai/intentParser";
import { UI } from "@/config";
import { ORIGINS } from "@/data/origins";
import { COMMODITY_NAMES, type UiText } from "@/i18n";
import type { FormState } from "@/lib/formState";
import { COMMODITIES, type Commodity, type Language } from "@/schemas/domain";
import { FIELD } from "./app/layout";
import { CropArt } from "./CropArt";
import { OptionalExtras } from "./OptionalExtras";
import { QuickFill } from "./QuickFill";

const INPUT = `${FIELD} text-lg`;

interface Props {
  t: UiText;
  language: Language;
  form: FormState;
  invalid: ReadonlySet<string>;
  onChange: (patch: Partial<FormState>) => void;
  onCommodityChange: (c: Commodity) => void;
  /** Applies a parsed sentence to the form (the parent owns form state). */
  onParsed: (result: IntentResult) => void;
  /** While the live demo plays: the sentence being "typed" and its parse result. */
  demo?: { readonly text: string; readonly parsed?: IntentResult };
}

function Step({
  n,
  label,
  htmlFor,
  children,
}: {
  n: number;
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-cream"
        aria-hidden="true"
      >
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="font-semibold">
            {label}
          </label>
        ) : (
          <span className="font-semibold">{label}</span>
        )}
        {children}
      </div>
    </div>
  );
}

/** Crop details: quick fill, the three required steps, then optional extras. */
export function InputCard({
  t,
  language,
  form,
  invalid,
  onChange,
  onCommodityChange,
  onParsed,
  demo,
}: Props) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-display text-xl font-bold">{t.inputTitle}</h2>

      {/* Quick fill: voice or a typed sentence */}
      <QuickFill
        t={t}
        language={language}
        form={form}
        onParsed={onParsed}
        demo={demo}
      />

      {/* The three things every farmer needs to enter */}
      <div className="mt-5 flex flex-col gap-5">
        <Step n={1} label={t.crop}>
          <div
            role="radiogroup"
            aria-label={t.crop}
            className="grid grid-cols-3 gap-2 sm:grid-cols-5"
          >
            {COMMODITIES.map((c) => {
              const on = form.commodity === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onCommodityChange(c)}
                  className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-sm font-semibold transition-all ${
                    on
                      ? "border-forest bg-forest-soft shadow-sm"
                      : "border-line bg-card hover:-translate-y-0.5 hover:border-forest/50"
                  }`}
                >
                  <CropArt commodity={c} className="size-11" />
                  <span
                    className={`text-center leading-tight ${on ? "text-forest" : ""}`}
                  >
                    {COMMODITY_NAMES[language][c]}
                  </span>
                </button>
              );
            })}
          </div>
        </Step>

        <Step n={2} label={t.quantity} htmlFor="qty">
          <div className="relative max-w-56">
            <input
              id="qty"
              inputMode="decimal"
              className={`${INPUT} pr-24`}
              value={form.quantity}
              aria-invalid={invalid.has("quantityQtl")}
              aria-describedby="qty-unit"
              onChange={(e) => onChange({ quantity: e.target.value })}
            />
            <span
              id="qty-unit"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sage"
            >
              {t.quintals}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {UI.quickQuantities.map((q) => (
              <button
                key={q}
                type="button"
                aria-pressed={form.quantity === String(q)}
                onClick={() => onChange({ quantity: String(q) })}
                className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold tabular-nums transition-colors ${
                  form.quantity === String(q)
                    ? "border-forest bg-forest text-cream"
                    : "border-line bg-card hover:border-forest"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </Step>

        <Step n={3} label={t.village} htmlFor="origin">
          <select
            id="origin"
            className={INPUT}
            value={form.originId}
            onChange={(e) => onChange({ originId: e.target.value })}
          >
            {ORIGINS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} ({o.district})
              </option>
            ))}
          </select>
        </Step>
      </div>

      {/* Optional details, hidden until asked for */}
      <OptionalExtras t={t} form={form} invalid={invalid} onChange={onChange} />
    </section>
  );
}
