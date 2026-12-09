"use client";

import { useState } from "react";
import type { IntentResult } from "@/ai/intentParser";
import { COMMODITY_NAMES } from "@/ai/facts";
import { ORIGINS } from "@/data/origins";
import { COMMODITIES, QUALITY_GRADES, type Commodity, type Language, type QualityGrade } from "@/schemas/domain";
import { SPEECH_LOCALES, type UiText } from "./i18n";
import { Badge, Card, Field, inputClass, Segmented } from "./ui";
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

interface Props {
  t: UiText;
  language: Language;
  form: FormState;
  invalid: ReadonlySet<string>;
  onChange: (patch: Partial<FormState>) => void;
  onCommodityChange: (c: Commodity) => void;
  onParsed: (result: IntentResult) => void;
}

export function InputPanel({ t, language, form, invalid, onChange, onCommodityChange, onParsed }: Props) {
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
    if (i.originText) chips.push({ key: "o", label: i.originText, unverified: !parsed.originId });
    if (i.qualityGrade) chips.push({ key: "g", label: t.grades[i.qualityGrade], unverified: false });
    if (i.localBuyerOfferPerQtl)
      chips.push({ key: "l", label: `₹${i.localBuyerOfferPerQtl}${t.perQtl}`, unverified: unv.has("localBuyerOfferPerQtl") });
    if (i.sharedTruckPoolQtl)
      chips.push({ key: "p", label: `🚚 ${i.sharedTruckPoolQtl} ${t.qtl}`, unverified: unv.has("sharedTruckPoolQtl") });
  }

  const missingLabel: Record<IntentResult["missingFields"][number], string> = {
    commodity: t.crop,
    quantityQtl: t.quantity,
    origin: t.village,
  };

  return (
    <div className="flex flex-col gap-4">
      <Card title={t.tellUs}>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void read();
          }}
        >
          <label htmlFor="free-text" className="sr-only">
            {t.tellUs}
          </label>
          <textarea
            id="free-text"
            rows={2}
            maxLength={300}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.inputPlaceholder}
            className={`${inputClass} py-2 leading-snug`}
          />
          <div className="flex flex-wrap gap-2">
            {speech.supported ? (
              <button
                type="button"
                onClick={speech.listening ? speech.stop : speech.start}
                aria-pressed={speech.listening}
                className={`min-h-12 flex-1 rounded-xl border-2 px-4 text-lg font-semibold ${
                  speech.listening ? "animate-pulse border-chilli-600 bg-red-50 text-chilli-600" : "border-leaf-700 text-leaf-700"
                }`}
              >
                🎤 {speech.listening ? t.listening : t.speak}
              </button>
            ) : null}
            <button
              type="submit"
              disabled={busy || !text.trim()}
              className="min-h-12 flex-1 rounded-xl bg-leaf-700 px-4 text-lg font-bold text-white disabled:opacity-50"
            >
              {busy ? t.reading : t.read}
            </button>
          </div>
          <p className="text-xs text-soil-900/70">{speech.supported ? t.voiceNote : t.voiceUnsupported}</p>
        </form>

        {parseError ? <p className="mt-3 text-sm text-chilli-600">{t.aiFailed}</p> : null}

        {parsed ? (
          <div className="mt-3 flex flex-col gap-2" aria-live="polite">
            <p className="text-sm font-semibold">{t.understood}</p>
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <span
                  key={c.key}
                  className={`rounded-full border-2 px-3 py-1 text-sm font-semibold ${
                    c.unverified ? "border-turmeric-500 bg-amber-50" : "border-leaf-600 bg-green-50"
                  }`}
                >
                  {c.label}
                  {c.unverified ? ` · ${t.checkThis} ⚠️` : " ✓"}
                </span>
              ))}
            </div>
            {parsed.missingFields.length ? (
              <p className="text-sm text-chilli-600">
                {t.stillNeeded} {parsed.missingFields.map((f) => missingLabel[f]).join(", ")}
              </p>
            ) : null}
          </div>
        ) : null}
      </Card>

      <Card title={t.orFillIn}>
        <div className="flex flex-col gap-4">
          <Field label={t.crop}>
            <Segmented
              label={t.crop}
              value={form.commodity}
              onChange={onCommodityChange}
              options={COMMODITIES.map((c) => ({ value: c, label: COMMODITY_NAMES[language][c] }))}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t.quantity} (${t.qtl})`} htmlFor="qty" error={invalid.has("quantityQtl")}>
              <input
                id="qty"
                inputMode="decimal"
                className={inputClass}
                value={form.quantity}
                aria-invalid={invalid.has("quantityQtl")}
                onChange={(e) => onChange({ quantity: e.target.value })}
              />
            </Field>
            <Field label={t.village} htmlFor="origin">
              <select
                id="origin"
                className={inputClass}
                value={form.originId}
                onChange={(e) => onChange({ originId: e.target.value })}
              >
                {ORIGINS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.district})
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label={t.grade} hint={t.gradeIsEstimate}>
            <Segmented
              label={t.grade}
              value={form.grade}
              onChange={(grade) => onChange({ grade })}
              options={QUALITY_GRADES.map((g) => ({ value: g, label: t.grades[g] }))}
            />
          </Field>

          <Field label={t.localOffer} hint={t.localOfferHint} htmlFor="offer" error={invalid.has("localBuyerOfferPerQtl")}>
            <input
              id="offer"
              inputMode="decimal"
              className={inputClass}
              placeholder="₹"
              value={form.offer}
              aria-invalid={invalid.has("localBuyerOfferPerQtl")}
              onChange={(e) => onChange({ offer: e.target.value })}
            />
          </Field>

          <div className="flex flex-col gap-2 rounded-xl bg-soil-50 p-3">
            <label className="flex min-h-11 items-center gap-3 text-base font-semibold">
              <input
                type="checkbox"
                className="size-6 accent-leaf-700"
                checked={form.poolOn}
                onChange={(e) => onChange({ poolOn: e.target.checked })}
              />
              🚚 {t.sharedTruck}
            </label>
            <p className="text-xs text-soil-900/70">{t.sharedTruckHint}</p>
            {form.poolOn ? (
              <Field label={t.poolSize} htmlFor="pool" error={invalid.has("sharedTruckPoolQtl")}>
                <input
                  id="pool"
                  inputMode="decimal"
                  className={inputClass}
                  value={form.pool}
                  aria-invalid={invalid.has("sharedTruckPoolQtl")}
                  onChange={(e) => onChange({ pool: e.target.value })}
                />
              </Field>
            ) : null}
            {invalid.has("sharedTruckPoolQtl") ? <Badge tone="STALE">{t.fixInputs}</Badge> : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
