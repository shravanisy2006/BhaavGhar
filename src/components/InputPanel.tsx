"use client";

import { useState } from "react";
import { COMMODITY_NAMES } from "@/ai/facts";
import type { IntentResult } from "@/ai/intentParser";
import { ORIGINS } from "@/data/origins";
import { COMMODITIES, QUALITY_GRADES, type Commodity, type Language, type QualityGrade } from "@/schemas/domain";
import { SPEECH_LOCALES, type UiText } from "./i18n";
import { useSpeechInput } from "./useSpeechInput";

export interface FormState {
  commodity: Commodity;
  quantity: string;
  originId: string;
  grade: QualityGrade;
  offer: string;
  poolOn: boolean;
  pool: string;
}

const CARD = "rounded-3xl border border-line bg-card p-5 shadow-sm";
const INPUT =
  "min-h-12 w-full rounded-xl border border-line bg-cream/60 px-3 text-lg outline-none transition-colors focus-visible:border-forest focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-forest/25 aria-[invalid=true]:border-terracotta aria-[invalid=true]:bg-terracotta-soft";

function Pills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-full border px-4 text-base font-semibold transition-colors ${
              active ? "border-forest bg-forest text-cream" : "border-line bg-card hover:border-forest"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function VoiceButton({ listening, onClick, t }: { listening: boolean; onClick: () => void; t: UiText }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={listening}
      aria-label={listening ? t.listening : t.speak}
      className={`relative flex size-14 shrink-0 items-center justify-center rounded-full border-2 text-2xl transition-colors ${
        listening ? "animate-pulse-ring border-terracotta bg-terracotta text-white" : "border-forest bg-card text-forest hover:bg-forest-soft"
      }`}
    >
      {listening ? (
        <span className="flex h-6 items-center gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="animate-wave h-full w-[3px] origin-center rounded-full bg-white" style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </span>
      ) : (
        <span aria-hidden="true">🎤</span>
      )}
    </button>
  );
}

export function TellUsCard({ t, language, onParsed }: { t: UiText; language: Language; onParsed: (r: IntentResult) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState<IntentResult | null>(null);
  const [parseError, setParseError] = useState(false);
  const speech = useSpeechInput(SPEECH_LOCALES[language], setText);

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
      setParseError(true);
    } finally {
      setBusy(false);
    }
  }

  const chips: { key: string; label: string; unverified: boolean }[] = [];
  if (parsed) {
    const i = parsed.intent;
    const unv = new Set(parsed.unverifiedFields);
    if (i.commodity) chips.push({ key: "c", label: COMMODITY_NAMES[language][i.commodity], unverified: false });
    if (i.quantityQtl) chips.push({ key: "q", label: `${i.quantityQtl} ${t.qtl}`, unverified: unv.has("quantityQtl") });
    if (i.originText) chips.push({ key: "o", label: `📍 ${i.originText}`, unverified: !parsed.originId });
    if (i.qualityGrade) chips.push({ key: "g", label: t.grades[i.qualityGrade], unverified: false });
    if (i.localBuyerOfferPerQtl)
      chips.push({ key: "l", label: `🤝 ₹${i.localBuyerOfferPerQtl}${t.perQtl}`, unverified: unv.has("localBuyerOfferPerQtl") });
    if (i.sharedTruckPoolQtl)
      chips.push({ key: "p", label: `🚚 ${i.sharedTruckPoolQtl} ${t.qtl}`, unverified: unv.has("sharedTruckPoolQtl") });
  }
  const missingLabel: Record<IntentResult["missingFields"][number], string> = { commodity: t.crop, quantityQtl: t.quantity, origin: t.village };

  return (
    <section className={CARD}>
      <h2 className="font-display text-xl font-bold">{t.tellUs}</h2>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void read();
        }}
      >
        <div className="flex items-start gap-3">
          {speech.supported ? <VoiceButton listening={speech.listening} onClick={speech.listening ? speech.stop : speech.start} t={t} /> : null}
          <div className="flex-1">
            <label htmlFor="free-text" className="sr-only">
              {t.tellUs}
            </label>
            <textarea
              id="free-text"
              rows={2}
              maxLength={300}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={speech.listening ? t.listeningHint : t.inputPlaceholder}
              className={`${INPUT} py-2 leading-snug`}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="min-h-12 rounded-xl bg-forest px-4 text-lg font-bold text-cream transition-opacity disabled:opacity-40"
        >
          {busy ? t.reading : t.read}
        </button>
        <p className="text-xs text-sage">{speech.supported ? t.voiceNote : t.voiceUnsupported}</p>
      </form>

      {parseError ? <p className="mt-3 text-sm text-terracotta-ink">{t.aiFailed}</p> : null}

      {parsed ? (
        <div className="mt-3 flex flex-col gap-2" aria-live="polite">
          <p className="text-sm font-semibold">{t.understood}</p>
          <div className="flex flex-wrap gap-2">
            {chips.map((c, i) => (
              <span
                key={c.key}
                className={`animate-rise-in rounded-full border px-3 py-1 text-sm font-semibold ${
                  c.unverified ? "border-terracotta bg-terracotta-soft text-terracotta-ink" : "border-forest/40 bg-forest-soft text-forest"
                }`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {c.label}
                {c.unverified ? ` · ${t.checkThis} ⚠️` : " ✓"}
              </span>
            ))}
          </div>
          {parsed.missingFields.length ? (
            <p className="text-sm text-terracotta-ink">
              {t.stillNeeded} {parsed.missingFields.map((f) => missingLabel[f]).join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

interface DetailsProps {
  t: UiText;
  language: Language;
  form: FormState;
  invalid: ReadonlySet<string>;
  distanceKm?: number;
  onChange: (patch: Partial<FormState>) => void;
  onCommodityChange: (c: Commodity) => void;
}

export function DetailsCard({ t, language, form, invalid, onChange, onCommodityChange }: DetailsProps) {
  return (
    <section className={CARD}>
      <h2 className="font-display text-xl font-bold">{t.orFillIn}</h2>
      <div className="mt-3 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">{t.crop}</span>
          <Pills label={t.crop} value={form.commodity} onChange={onCommodityChange} options={COMMODITIES.map((c) => ({ value: c, label: COMMODITY_NAMES[language][c] }))} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="qty" className={`text-sm font-semibold ${invalid.has("quantityQtl") ? "text-terracotta-ink" : ""}`}>
              {t.quantity} ({t.qtl})
            </label>
            <input id="qty" inputMode="decimal" className={INPUT} value={form.quantity} aria-invalid={invalid.has("quantityQtl")} onChange={(e) => onChange({ quantity: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="origin" className="text-sm font-semibold">
              {t.village}
            </label>
            <select id="origin" className={INPUT} value={form.originId} onChange={(e) => onChange({ originId: e.target.value })}>
              {ORIGINS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} ({o.district})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">{t.grade}</span>
          <Pills label={t.grade} value={form.grade} onChange={(grade) => onChange({ grade })} options={QUALITY_GRADES.map((g) => ({ value: g, label: t.grades[g] }))} />
          <p className="text-xs text-sage">{t.gradeIsEstimate}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="offer" className={`text-sm font-semibold ${invalid.has("localBuyerOfferPerQtl") ? "text-terracotta-ink" : ""}`}>
            🤝 {t.localOffer}
          </label>
          <input id="offer" inputMode="decimal" className={INPUT} placeholder="₹" value={form.offer} aria-invalid={invalid.has("localBuyerOfferPerQtl")} onChange={(e) => onChange({ offer: e.target.value })} />
          <p className="text-xs text-sage">{t.localOfferHint}</p>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-parchment/70 p-3">
          <label className="flex min-h-11 items-center gap-3 text-base font-semibold">
            <input type="checkbox" className="size-6 accent-forest" checked={form.poolOn} onChange={(e) => onChange({ poolOn: e.target.checked })} />
            🚚 {t.sharedTruck}
          </label>
          <p className="text-xs text-sage">{t.sharedTruckHint}</p>
          {form.poolOn ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pool" className={`text-sm font-semibold ${invalid.has("sharedTruckPoolQtl") ? "text-terracotta-ink" : ""}`}>
                {t.poolSize}
              </label>
              <input id="pool" inputMode="decimal" className={INPUT} value={form.pool} aria-invalid={invalid.has("sharedTruckPoolQtl")} onChange={(e) => onChange({ pool: e.target.value })} />
              {invalid.has("sharedTruckPoolQtl") ? <p className="text-xs font-semibold text-terracotta-ink">{t.fixInputs}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
