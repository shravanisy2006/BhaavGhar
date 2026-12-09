import type { FreshnessInfo } from "@/data/freshness";
import { formatDate } from "@/lib/format";
import { SCENARIOS, type Scenario } from "@/lib/scenarios";
import { LANGUAGES, type Language } from "@/schemas/domain";
import { LANGUAGE_LABELS, LANGUAGE_SHORT, type UiText } from "./i18n";

interface Props {
  t: UiText;
  language: Language;
  onLanguage: (l: Language) => void;
  activeScenario?: Scenario["id"];
  onScenario: (s: Scenario) => void;
  provenance?: {
    origin: "snapshot" | "live" | "mixed";
    asOfDate?: string;
    freshness?: FreshnessInfo;
  };
}

const FRESH_STYLE = {
  FRESH: "border-forest/30 bg-forest-soft text-forest",
  AGING: "border-terracotta/40 bg-terracotta-soft text-terracotta-ink",
  STALE: "border-terracotta bg-terracotta-soft text-terracotta-ink",
} as const;

export function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1e5631" />
      <path d="M8 28h24M12 28V19l8-7 8 7v9" fill="none" stroke="#faf8f3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="22" r="2.6" fill="#c85a17" />
    </svg>
  );
}

export function TopBar({ t, language, onLanguage, activeScenario, onScenario, provenance }: Props) {
  const fresh = provenance?.freshness;
  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div>
            <p className="font-display text-2xl leading-none font-bold tracking-tight sm:text-3xl">
              Bhaav<span className="text-forest">Ghar</span>
            </p>
            <p className="mt-1 text-[11px] font-bold tracking-[0.22em] text-sage">MANDISETU</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {provenance ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                fresh ? FRESH_STYLE[fresh.level] : "border-line bg-card text-sage"
              }`}
              title={provenance.origin === "snapshot" ? t.sourceDemo : t.sourceLive}
            >
              <span className={`size-2 rounded-full ${fresh?.level === "FRESH" ? "bg-forest" : "bg-terracotta"}`} />
              {provenance.origin === "snapshot" ? t.sourceDemo.split("(")[0]?.trim() : t.sourceLive}
              {provenance.asOfDate ? ` · ${formatDate(provenance.asOfDate, language)}` : ""}
              {fresh ? ` · ${t.freshness[fresh.level]}` : ""}
            </span>
          ) : null}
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
        </div>
      </div>

      <nav aria-label={t.tryCase} className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="shrink-0 text-xs font-bold tracking-wide text-sage uppercase">{t.tryCase}</span>
        {SCENARIOS.map((s) => {
          const active = s.id === activeScenario;
          const isTrap = s.id === "headline-trap";
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => onScenario(s)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all ${
                active
                  ? isTrap
                    ? "border-terracotta bg-terracotta text-white shadow-sm"
                    : "border-forest bg-forest text-cream shadow-sm"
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
    </header>
  );
}
