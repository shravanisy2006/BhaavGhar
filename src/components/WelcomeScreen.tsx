import { COMMODITY_NAMES } from "@/ai/facts";
import type { Scenario } from "@/lib/scenarios";
import { COMMODITIES, type Commodity, type Language } from "@/schemas/domain";
import { CropArt } from "./CropArt";
import { FarmerScene } from "./FarmerScene";
import type { UiText } from "./i18n";
import { BrandMark, LanguageToggle, ScenarioPills } from "./TopBar";

interface Props {
  t: UiText;
  language: Language;
  onLanguage: (l: Language) => void;
  onStart: () => void;
  /** Open the details page with this crop already selected. */
  onPickCrop: (c: Commodity) => void;
  onExample: (s: Scenario) => void;
  /** Play the self-running live demo. */
  onDemo: () => void;
}

/** The start page: the problem in one line, a living field scene, and one tap to begin. */
export function WelcomeScreen({ t, language, onLanguage, onStart, onPickCrop, onExample, onDemo }: Props) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-10 px-4 pt-5 pb-10 sm:px-6">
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

      <main className="flex flex-col gap-12">
        {/* Hero: message on one side, the field scene on the other */}
        <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col items-start gap-5">
            <p className="animate-rise-in rounded-full border border-forest/30 bg-forest-soft px-4 py-1.5 text-sm font-bold text-forest">
              🌾 {t.welcomeKicker}
            </p>
            <h1 className="animate-rise-in font-display text-4xl leading-[1.1] font-bold sm:text-5xl lg:text-6xl" style={{ animationDelay: "80ms" }}>
              {t.welcomeTitle}
            </h1>
            <blockquote
              className="animate-rise-in font-display border-l-4 border-terracotta pl-4 text-xl leading-snug text-sage italic sm:text-2xl"
              style={{ animationDelay: "160ms" }}
            >
              {t.welcomeQuote}
            </blockquote>
            <div className="animate-rise-in flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={{ animationDelay: "240ms" }}>
              <button
                type="button"
                onClick={onStart}
                className="min-h-14 rounded-2xl bg-forest px-8 text-xl font-bold text-cream shadow-[0_10px_24px_-10px_rgba(30,86,49,0.7)] transition-transform hover:-translate-y-0.5"
              >
                {t.start}
              </button>
              <button
                type="button"
                onClick={onDemo}
                className="min-h-14 rounded-2xl border-2 border-forest bg-card px-6 text-lg font-bold text-forest transition-colors hover:bg-forest-soft"
              >
                {t.liveDemo}
              </button>
            </div>
          </div>

          <div className="animate-rise-in order-first lg:order-none" style={{ animationDelay: "120ms" }}>
            <div className="overflow-hidden rounded-[28px] border border-line bg-card shadow-[0_20px_50px_-24px_rgba(30,86,49,0.45)]">
              <FarmerScene className="block h-auto w-full" />
            </div>
          </div>
        </section>

        {/* Crop chooser: each card opens the same details page with that crop selected */}
        <section aria-labelledby="choose-crop">
          <h2 id="choose-crop" className="font-display text-2xl font-bold">
            {t.chooseCrop}
          </h2>
          <p className="mt-1 text-sage">{t.chooseCropHint}</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {COMMODITIES.map((c, i) => (
              <li key={c} className="animate-rise-in" style={{ animationDelay: `${300 + i * 60}ms` }}>
                <button
                  type="button"
                  onClick={() => onPickCrop(c)}
                  className="group flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-line bg-card p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-forest hover:shadow-md focus-visible:border-forest"
                >
                  <span className="flex size-20 items-center justify-center rounded-2xl bg-parchment transition-colors group-hover:bg-forest-soft">
                    <CropArt commodity={c} className="size-16" />
                  </span>
                  <span className="text-center text-lg leading-tight font-bold">{COMMODITY_NAMES[language][c]}</span>
                  <span className="text-sm font-semibold text-forest opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <ol className="grid gap-3 sm:grid-cols-3">
          {t.welcomeSteps.map((step, i) => (
            <li key={step} className="flex gap-3 rounded-2xl border border-line bg-card/90 p-4 shadow-sm">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-cream">{i + 1}</span>
              <span className="text-base leading-snug">{step}</span>
            </li>
          ))}
        </ol>

        <section className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-sage">{t.tryDemo}</p>
          <ScenarioPills t={t} onPick={onExample} />
        </section>
      </main>

      <footer className="text-center text-xs text-sage">{t.footer}</footer>
    </div>
  );
}
