"use client";

import { useState } from "react";
import type { IntentResult } from "@/ai/intentParser";
import { LIMITS } from "@/config";
import { COMMODITY_NAMES, SPEECH_LOCALES, type UiText } from "@/i18n";
import { missingFields, type FormState } from "@/lib/formState";
import type { Language } from "@/schemas/domain";
import { FIELD } from "./app/layout";
import { useSpeechInput } from "./useSpeechInput";

interface Props {
  t: UiText;
  language: Language;
  form: FormState;
  /** Applies a parsed sentence to the form (the parent owns form state). */
  onParsed: (result: IntentResult) => void;
  /** While the live demo plays: the sentence being "typed" and its parse result. */
  demo?: { readonly text: string; readonly parsed?: IntentResult };
}

/** Voice or a typed sentence fills the form; chips show what was understood and what is still needed. */
export function QuickFill({ t, language, form, onParsed, demo }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ownParsed, setParsed] = useState<IntentResult | null>(null);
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
      setParsed(null);
      setParseError(true);
    } finally {
      setBusy(false);
    }
  }

  // The live demo shows its own sentence and result in the same box.
  const parsed = demo ? (demo.parsed ?? null) : ownParsed;
  const shownText = demo ? demo.text : text;

  // Chips list only what the sentence filled in; "still needed" is computed from the form itself.
  const chips: { key: string; label: string; unverified: boolean }[] = [];
  if (parsed) {
    const i = parsed.intent;
    const unv = new Set(parsed.unverifiedFields);
    if (i.commodity)
      chips.push({
        key: "c",
        label: COMMODITY_NAMES[language][i.commodity],
        unverified: false,
      });
    if (i.quantityQtl)
      chips.push({
        key: "q",
        label: `${i.quantityQtl} ${t.quintals}`,
        unverified: unv.has("quantityQtl"),
      });
    if (i.originText)
      chips.push({
        key: "o",
        label: `📍 ${i.originText}`,
        unverified: !parsed.originId,
      });
    if (i.qualityGrade)
      chips.push({
        key: "g",
        label: t.grades[i.qualityGrade],
        unverified: false,
      });
    if (i.localBuyerOfferPerQtl)
      chips.push({
        key: "l",
        label: `🤝 ₹${i.localBuyerOfferPerQtl}${t.perQtl}`,
        unverified: unv.has("localBuyerOfferPerQtl"),
      });
    if (i.sharedTruckPoolQtl)
      chips.push({
        key: "p",
        label: `🚚 ${i.sharedTruckPoolQtl} ${t.quintals}`,
        unverified: unv.has("sharedTruckPoolQtl"),
      });
  }
  const stillNeeded = parsed ? missingFields(form) : [];

  return (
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
              speech.listening
                ? "animate-pulse-ring border-terracotta bg-terracotta text-white"
                : "border-forest bg-card text-forest hover:bg-forest-soft"
            }`}
          >
            {speech.listening ? (
              <span
                className="flex h-5 items-center gap-[3px]"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="animate-wave h-full w-[3px] rounded-full bg-white"
                    style={{ animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </span>
            ) : (
              <span aria-hidden="true">🎤</span>
            )}
          </button>
        ) : null}
        <input
          id="free-text"
          maxLength={LIMITS.maxUserTextLength}
          value={shownText}
          readOnly={demo !== undefined}
          onChange={(e) => setText(e.target.value)}
          placeholder={speech.listening ? t.listeningHint : t.inputPlaceholder}
          className={`${FIELD} min-w-0 flex-1 text-base`}
        />
      </div>
      <button
        type="submit"
        disabled={busy || !text.trim()}
        className="mt-2 min-h-12 w-full rounded-xl bg-forest px-4 font-bold text-cream transition-opacity disabled:opacity-40"
      >
        {busy ? t.reading : t.read}
      </button>
      {!speech.supported ? (
        <p className="mt-1.5 text-xs text-sage">{t.voiceUnsupported}</p>
      ) : null}

      <div aria-live="polite">
        {parseError ? (
          <p className="mt-2 text-sm text-terracotta-ink">{t.parseFailed}</p>
        ) : null}
        {parsed && chips.length ? (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold">{t.filledIn}</span>
            {chips.map((c, i) => (
              <span
                key={c.key}
                className={`animate-rise-in rounded-full border px-2.5 py-0.5 text-sm font-semibold ${
                  c.unverified
                    ? "border-terracotta bg-terracotta-soft text-terracotta-ink"
                    : "border-forest/40 bg-forest-soft text-forest"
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
  );
}
