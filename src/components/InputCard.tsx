"use client";

import { useState, type ReactNode } from "react";
import { COMMODITY_NAMES } from "@/ai/facts";
import type { IntentResult } from "@/ai/intentParser";
import { ORIGINS } from "@/data/origins";
import { missingFields, type FormState } from "@/lib/formState";
import { COMMODITIES, QUALITY_GRADES, type Commodity, type Language } from "@/schemas/domain";
import { CropArt } from "./CropArt";
import { SPEECH_LOCALES, type UiText } from "./i18n";
import { useSpeechInput } from "./useSpeechInput";

const INPUT =
  "min-h-12 w-full rounded-xl border border-line bg-cream/60 px-3 text-lg outline-none transition-colors focus-visible:border-forest focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-forest/25 aria-[invalid=true]:border-terracotta aria-[invalid=true]:bg-terracotta-soft";

type Extra = "grade" | "offer" | "pool";

const QUICK_QUANTITIES = [10, 25, 50, 100] as const;

interface Props {
  t: UiText;
  language: Language;
  form: FormState;
  invalid: ReadonlySet<string>;
  onChange: (patch: Partial<FormState>) => void;
  onCommodityChange: (c: Commodity) => void;
  /** Applies a parsed sentence to the form (the parent owns form state). */
  onParsed: (result: IntentResult) => void;
}

function Step({ n, label, htmlFor, children }: { n: number; label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-cream" aria-hidden="true">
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

export function InputCard({ t, language, form, invalid, onChange, onCommodityChange, onParsed }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState<IntentResult | null>(null);
  const [parseError, setParseError] = useState(false);
  const [opened, setOpened] = useState<ReadonlySet<Extra>>(new Set());
  const speech = useSpeechInput(SPEECH_LOCALES[language], setText);

  // An optional section is shown when the farmer opened it, or when it already has a value
  // (e.g. filled in by voice or a scenario).
  const active: Record<Extra, boolean> = { grade: form.grade !== "FAQ", offer: form.offer.trim() !== "", pool: form.poolOn };
  const shown = (x: Extra) => opened.has(x) || active[x];

  function toggle(x: Extra) {
    const next = new Set(opened);
    if (shown(x)) {
      next.delete(x);
      if (x === "grade") onChange({ grade: "FAQ" });
      if (x === "offer") onChange({ offer: "" });
      if (x === "pool") onChange({ poolOn: false });
    } else {
      next.add(x);
      if (x === "pool") onChange({ poolOn: true });
    }
    setOpened(next);
  }

  async function read() {
    if (!text.trim()) return;
    setBusy(true);
    setParseError(false);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const result = (await res.json()) as IntentResult;
      setParsed(result);
      onParsed(result);
    } catch {
      setParsed(null);
      setParseError(true);
    } finally {
      setBusy(false);
    }
  }

  // Chips list only what the sentence filled in; "still needed" is computed from the form itself.
  const chips: { key: string; label: string; unverified: boolean }[] = [];
  if (parsed) {
    const i = parsed.intent;
    const unv = new Set(parsed.unverifiedFields);
    if (i.commodity) chips.push({ key: "c", label: COMMODITY_NAMES[language][i.commodity], unverified: false });
    if (i.quantityQtl) chips.push({ key: "q", label: `${i.quantityQtl} ${t.quintals}`, unverified: unv.has("quantityQtl") });
    if (i.originText) chips.push({ key: "o", label: `📍 ${i.originText}`, unverified: !parsed.originId });
    if (i.qualityGrade) chips.push({ key: "g", label: t.grades[i.qualityGrade], unverified: false });
    if (i.localBuyerOfferPerQtl) chips.push({ key: "l", label: `🤝 ₹${i.localBuyerOfferPerQtl}${t.perQtl}`, unverified: unv.has("localBuyerOfferPerQtl") });
    if (i.sharedTruckPoolQtl) chips.push({ key: "p", label: `🚚 ${i.sharedTruckPoolQtl} ${t.quintals}`, unverified: unv.has("sharedTruckPoolQtl") });
  }
  const stillNeeded = parsed ? missingFields(form) : [];

  const extras: { id: Extra; label: string; activeLabel?: string }[] = [
    { id: "grade", label: t.grade, activeLabel: active.grade ? t.grades[form.grade] : undefined },
    { id: "offer", label: t.localOfferShort, activeLabel: active.offer ? `₹${form.offer}${t.perQtl}` : undefined },
    { id: "pool", label: t.sharedTruck },
  ];

  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-display text-xl font-bold">{t.inputTitle}</h2>

      {/* Quick fill: voice or a typed sentence */}
      <form
        className="mt-3 rounded-2xl bg-parchment/70 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void read();
        }}
      >
        <label htmlFor="free-text" className="text-sm font-semibold text-sage">
          {t.quickFill}
        </label>
        <div className="mt-1.5 flex items-center gap-2">
          {speech.supported ? (
            <button
              type="button"
              onClick={speech.listening ? speech.stop : speech.start}
              aria-pressed={speech.listening}
              aria-label={speech.listening ? t.listening : t.speak}
              className={`relative flex size-12 shrink-0 items-center justify-center rounded-full border-2 text-xl transition-colors ${
                speech.listening ? "animate-pulse-ring border-terracotta bg-terracotta text-white" : "border-forest bg-card text-forest hover:bg-forest-soft"
              }`}
            >
              {speech.listening ? (
                <span className="flex h-5 items-center gap-[3px]" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="animate-wave h-full w-[3px] rounded-full bg-white" style={{ animationDelay: `${i * 0.12}s` }} />
                  ))}
                </span>
              ) : (
                <span aria-hidden="true">🎤</span>
              )}
            </button>
          ) : null}
          <input
            id="free-text"
            maxLength={300}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={speech.listening ? t.listeningHint : t.inputPlaceholder}
            className={`${INPUT} min-w-0 flex-1 text-base`}
          />
        </div>
        <button type="submit" disabled={busy || !text.trim()} className="mt-2 min-h-12 w-full rounded-xl bg-forest px-4 font-bold text-cream transition-opacity disabled:opacity-40">
          {busy ? t.reading : t.read}
        </button>
        {!speech.supported ? <p className="mt-1.5 text-xs text-sage">{t.voiceUnsupported}</p> : null}

        <div aria-live="polite">
          {parseError ? <p className="mt-2 text-sm text-terracotta-ink">{t.parseFailed}</p> : null}
          {parsed && chips.length ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold">{t.filledIn}</span>
              {chips.map((c, i) => (
                <span
                  key={c.key}
                  className={`animate-rise-in rounded-full border px-2.5 py-0.5 text-sm font-semibold ${
                    c.unverified ? "border-terracotta bg-terracotta-soft text-terracotta-ink" : "border-forest/40 bg-forest-soft text-forest"
                  }`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {c.label}
                  {c.unverified ? ` · ${t.checkThis}` : " ✓"}
                </span>
              ))}
            </div>
          ) : null}
          {stillNeeded.length ? (
            <p className="mt-2 text-sm font-semibold text-terracotta-ink">
              {t.stillNeeded} {stillNeeded.map((f) => t.required[f]).join(", ")}
            </p>
          ) : null}
        </div>
      </form>

      {/* The three things every farmer needs to enter */}
      <div className="mt-5 flex flex-col gap-5">
        <Step n={1} label={t.crop}>
          <div role="radiogroup" aria-label={t.crop} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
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
                    on ? "border-forest bg-forest-soft shadow-sm" : "border-line bg-card hover:-translate-y-0.5 hover:border-forest/50"
                  }`}
                >
                  <CropArt commodity={c} className="size-11" />
                  <span className={`text-center leading-tight ${on ? "text-forest" : ""}`}>{COMMODITY_NAMES[language][c]}</span>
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
            <span id="qty-unit" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sage">
              {t.quintals}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_QUANTITIES.map((q) => (
              <button
                key={q}
                type="button"
                aria-pressed={form.quantity === String(q)}
                onClick={() => onChange({ quantity: String(q) })}
                className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold tabular-nums transition-colors ${
                  form.quantity === String(q) ? "border-forest bg-forest text-cream" : "border-line bg-card hover:border-forest"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </Step>

        <Step n={3} label={t.village} htmlFor="origin">
          <select id="origin" className={INPUT} value={form.originId} onChange={(e) => onChange({ originId: e.target.value })}>
            {ORIGINS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} ({o.district})
              </option>
            ))}
          </select>
        </Step>
      </div>

      {/* Optional details, hidden until asked for */}
      <div className="mt-5 border-t border-line pt-4">
        <p className="text-xs font-bold tracking-wide text-sage uppercase">{t.optional}</p>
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
                  on ? "border-forest bg-forest-soft text-forest" : "border-dashed border-sage/60 bg-card hover:border-forest"
                }`}
              >
                {on ? "✓" : "+"} {x.activeLabel ?? x.label}
              </button>
            );
          })}
        </div>

        {shown("grade") ? (
          <div id="extra-grade" className="animate-rise-in mt-3 rounded-2xl border border-line p-3">
            <p className="font-semibold">{t.grade}</p>
            <div role="radiogroup" aria-label={t.grade} className="mt-2 flex flex-wrap gap-2">
              {QUALITY_GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={form.grade === g}
                  onClick={() => onChange({ grade: g })}
                  className={`min-h-11 rounded-full border px-3.5 text-sm font-semibold ${
                    form.grade === g ? "border-forest bg-forest text-cream" : "border-line bg-card hover:border-forest"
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
          <div id="extra-offer" className="animate-rise-in mt-3 rounded-2xl border border-line p-3">
            <label htmlFor="offer" className="font-semibold">
              🤝 {t.localOffer}
            </label>
            <div className="relative mt-1.5 max-w-56">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sage">₹</span>
              <input
                id="offer"
                inputMode="decimal"
                className={`${INPUT} pr-20 pl-7`}
                value={form.offer}
                aria-invalid={invalid.has("localBuyerOfferPerQtl")}
                onChange={(e) => onChange({ offer: e.target.value })}
              />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sage">{t.perQtl}</span>
            </div>
            <p className="mt-1.5 text-xs text-sage">{t.localOfferHint}</p>
          </div>
        ) : null}

        {shown("pool") ? (
          <div id="extra-pool" className="animate-rise-in mt-3 rounded-2xl border border-line p-3">
            <label htmlFor="pool" className="font-semibold">
              🚚 {t.poolSize}
            </label>
            <div className="relative mt-1.5 max-w-56">
              <input
                id="pool"
                inputMode="decimal"
                className={`${INPUT} pr-24`}
                value={form.pool}
                aria-invalid={invalid.has("sharedTruckPoolQtl")}
                onChange={(e) => onChange({ pool: e.target.value, poolOn: true })}
              />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sage">{t.quintals}</span>
            </div>
            <p className={`mt-1.5 text-xs ${invalid.has("sharedTruckPoolQtl") ? "font-semibold text-terracotta-ink" : "text-sage"}`}>
              {invalid.has("sharedTruckPoolQtl") ? t.fixInputs : t.sharedTruckHint}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
