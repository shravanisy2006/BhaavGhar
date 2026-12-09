import { COMMODITY_NAMES } from "@/ai/facts";
import type { Scenario } from "@/lib/scenarios";
import { COMMODITIES, type Language } from "@/schemas/domain";
import { CropArt } from "./CropArt";
import type { UiText } from "./i18n";
import { BrandMark, LanguageToggle, ScenarioPills } from "./TopBar";

interface Props {
  t: UiText;
  language: Language;
  onLanguage: (l: Language) => void;
  onStart: () => void;
  onExample: (s: Scenario) => void;
}

/** The start page: what BhaavGhar is for, in one look, and one button to begin. */
export function WelcomeScreen({ t, language, onLanguage, onStart, onExample }: Props) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pt-5 pb-10 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandMark />
          <span>
            <span className="font-display block text-2xl leading-none font-bold tracking-tight">
              Bhaav<span className="text-forest">Ghar</span>
            </span>
            <span className="mt-1 block text-[11px] font-bold tracking-[0.22em] text-sage">MANDISETU</span>
          </span>
        </div>
        <LanguageToggle t={t} language={language} onLanguage={onLanguage} />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 py-10 text-center">
        <p className="animate-rise-in rounded-full border border-forest/30 bg-forest-soft px-4 py-1.5 text-sm font-bold text-forest">
          🌾 {t.welcomeKicker}
        </p>

        <h1 className="animate-rise-in font-display max-w-3xl text-4xl leading-tight font-bold sm:text-6xl" style={{ animationDelay: "80ms" }}>
          {t.welcomeTitle}
        </h1>

        <figure className="animate-rise-in max-w-2xl" style={{ animationDelay: "160ms" }}>
          <blockquote className="font-display text-xl leading-snug text-sage italic sm:text-2xl">
            <span className="text-3xl text-terracotta" aria-hidden="true">
              “
            </span>
            {t.welcomeQuote}
            <span className="text-3xl text-terracotta" aria-hidden="true">
              ”
            </span>
          </blockquote>
        </figure>

        <ul className="animate-rise-in flex flex-wrap justify-center gap-3 sm:gap-5" style={{ animationDelay: "240ms" }} aria-label={t.crop}>
          {COMMODITIES.map((c) => (
            <li key={c} className="flex w-20 flex-col items-center gap-1">
              <span className="flex size-16 items-center justify-center rounded-2xl border border-line bg-card shadow-sm">
                <CropArt commodity={c} className="size-12" />
              </span>
              <span className="text-xs font-semibold text-sage">{COMMODITY_NAMES[language][c]}</span>
            </li>
          ))}
        </ul>

        <ol className="animate-rise-in grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3" style={{ animationDelay: "320ms" }}>
          {t.welcomeSteps.map((step, i) => (
            <li key={step} className="flex gap-3 rounded-2xl border border-line bg-card/90 p-4 shadow-sm">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-cream">{i + 1}</span>
              <span className="text-base leading-snug">{step}</span>
            </li>
          ))}
        </ol>

        <div className="animate-rise-in flex w-full max-w-md flex-col gap-3" style={{ animationDelay: "400ms" }}>
          <button
            type="button"
            onClick={onStart}
            className="min-h-14 rounded-2xl bg-forest px-6 text-xl font-bold text-cream shadow-[0_10px_24px_-10px_rgba(30,86,49,0.7)] transition-transform hover:-translate-y-0.5"
          >
            {t.start}
          </button>
        </div>

        <div className="animate-rise-in flex flex-col items-center gap-2" style={{ animationDelay: "480ms" }}>
          <p className="text-sm font-semibold text-sage">{t.tryDemo}</p>
          <ScenarioPills t={t} onPick={onExample} />
        </div>
      </main>

      <footer className="text-center text-xs text-sage">{t.footer}</footer>
    </div>
  );
}
