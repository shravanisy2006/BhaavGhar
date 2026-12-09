import type { FreshnessInfo } from "@/data/freshness";
import { formatDate } from "@/lib/format";
import { SCENARIOS, type Scenario } from "@/lib/scenarios";
import { LANGUAGES, type Language } from "@/schemas/domain";
import { LANGUAGE_LABELS, LANGUAGE_SHORT, type UiText } from "./i18n";

const FRESH_STYLE = {
  FRESH: "border-forest/30 bg-forest-soft text-forest",
  AGING: "border-terracotta/40 bg-terracotta-soft text-terracotta-ink",
  STALE: "border-terracotta bg-terracotta-soft text-terracotta-ink",
} as const;

export function BrandMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`${className} shrink-0`} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1e5631" />
      <path d="M8 28h24M12 28V19l8-7 8 7v9" fill="none" stroke="#faf8f3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="22" r="2.6" fill="#c85a17" />
    </svg>
  );
}

export function LanguageToggle({ t, language, onLanguage }: { t: UiText; language: Language; onLanguage: (l: Language) => void }) {
  return (
    <div role="radiogroup" aria-label={t.languageLabel} className="flex rounded-full border border-line bg-card p-1">
      {LANGUAGES.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={l === language}
          aria-label={LANGUAGE_LABELS[l]}
          onClick={() => onLanguage(l)}
          className={`min-h-9 min-w-11 rounded-full px-3 text-sm font-bold transition-colors ${
            l === language ? "bg-forest text-cream" : "text-sage hover:text-ink"
          }`}
        >
          {LANGUAGE_SHORT[l]}
        </button>
      ))}
    </div>
  );
}

export function ScenarioPills({ t, active, onPick }: { t: UiText; active?: Scenario["id"]; onPick: (s: Scenario) => void }) {
  return (
    <nav aria-label={t.examples} className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <span className="shrink-0 text-xs font-bold tracking-wide text-sage uppercase">{t.examples}</span>
      {SCENARIOS.map((s) => {
        const on = s.id === active;
        const isTrap = s.id === "headline-trap";
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(s)}
            className={`min-h-10 shrink-0 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
              on
                ? isTrap
                  ? "border-terracotta bg-terracotta text-white"
                  : "border-forest bg-forest text-cream"
                : isTrap
                  ? "border-terracotta/50 bg-terracotta-soft text-terracotta-ink hover:border-terracotta"
                  : "border-line bg-card hover:border-forest"
            }`}
          >
            {s.emoji} {t.scenarios[s.id]}
          </button>
        );
      })}
    </nav>
  );
}

interface Props {
  t: UiText;
  language: Language;
  onLanguage: (l: Language) => void;
  onHome: () => void;
  provenance?: { origin: "snapshot" | "live" | "mixed"; asOfDate?: string; freshness?: FreshnessInfo };
}

export function TopBar({ t, language, onLanguage, onHome, provenance }: Props) {
  const fresh = provenance?.freshness;
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" onClick={onHome} className="flex items-center gap-3 rounded-xl text-left" aria-label="BhaavGhar">
        <BrandMark />
        <span>
          <span className="font-display block text-2xl leading-none font-bold tracking-tight sm:text-3xl">
            Bhaav<span className="text-forest">Ghar</span>
          </span>
          <span className="mt-1 block text-[11px] font-bold tracking-[0.22em] text-sage">MANDISETU</span>
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-2">
        {provenance ? (
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${fresh ? FRESH_STYLE[fresh.level] : "border-line bg-card text-sage"}`}>
            <span className={`size-2 rounded-full ${fresh?.level === "FRESH" ? "bg-forest" : "bg-terracotta"}`} />
            {provenance.origin === "snapshot" ? t.sourceDemo.split("(")[0]?.trim() : t.sourceLive}
            {provenance.asOfDate ? ` · ${formatDate(provenance.asOfDate, language)}` : ""}
            {fresh ? ` · ${t.freshness[fresh.level]}` : ""}
          </span>
        ) : null}
        <LanguageToggle t={t} language={language} onLanguage={onLanguage} />
      </div>
    </header>
  );
}

/** Progress through the three working steps; completed steps can be revisited. */
export function StepNav({ t, current, onGo }: { t: UiText; current: 0 | 1 | 2; onGo: (i: 0 | 1 | 2) => void }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Progress">
      {t.stepNames.map((name, i) => {
        const idx = i as 0 | 1 | 2;
        const done = idx < current;
        const here = idx === current;
        return (
          <li key={name} className={`flex min-w-0 items-center gap-2 ${here ? "flex-[3]" : "flex-1"} sm:flex-1`}>
            <button
              type="button"
              disabled={!done}
              onClick={() => onGo(idx)}
              aria-current={here ? "step" : undefined}
              className={`flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-full border px-2.5 font-semibold transition-colors ${
                here ? "border-forest bg-forest text-cream" : done ? "border-forest/40 bg-forest-soft text-forest hover:border-forest" : "border-line bg-card text-sage"
              }`}
            >
              <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${here ? "bg-cream text-forest" : done ? "bg-forest text-cream" : "bg-parchment"}`}>
                {done ? "✓" : i + 1}
              </span>
              <span className={`truncate ${here ? "" : "hidden sm:inline"}`}>{name}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
