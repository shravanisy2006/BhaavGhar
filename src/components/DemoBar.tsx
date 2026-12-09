import type { Verdict } from "@/engine/types";
import { headlineTrap } from "@/lib/verdictData";
import { formatRupees } from "@/lib/format";
import { type UiText, optionDisplayName } from "@/i18n";
import { formatFlipValue } from "./labels";

export const DEMO_STEPS = ["type", "fill", "result", "slider", "flip", "message", "done"] as const;
export type DemoStep = (typeof DEMO_STEPS)[number];

interface Props {
  t: UiText;
  step: DemoStep;
  verdict?: Verdict;
  onStop: () => void;
  onTry: () => void;
}

/**
 * Caption bar for the self-playing demo. Captions with numbers read them from the
 * live verdict, so the narration always matches what the engine computed on screen.
 */
export function DemoBar({ t, step, verdict, onStop, onTry }: Props) {
  // After the slider crosses, the old winner is the runner-up: its "wins if above" point is the crossing.
  const crossing = verdict?.flipPoints.find((f) => f.parameter === "vehicleRatePerKm");
  const trap = verdict ? headlineTrap(verdict) : undefined;
  const caption: Record<DemoStep, string> = {
    type: t.capType,
    fill: t.capFill,
    result: verdict
      ? `${t.capResult(optionDisplayName(verdict.winner, t), formatRupees(verdict.winner.netPerQtl))}${
          trap ? ` ${t.trapGain(optionDisplayName(trap, t), formatRupees(trap.headlineAdvantagePerQtl), formatRupees(trap.netShortfallTotal))}` : ""
        }`
      : t.capFill,
    slider: t.capSlider,
    flip: crossing && verdict ? t.capFlip(optionDisplayName(verdict.winner, t), formatFlipValue(crossing, t)) : t.capSlider,
    message: t.capMessage,
    done: t.capDone,
  };
  const index = DEMO_STEPS.indexOf(step);

  return (
    <div data-demo-bar className="fixed inset-x-3 bottom-3 z-30 mx-auto max-w-3xl" role="status" aria-live="polite">
      <div className="animate-rise-in rounded-3xl border border-forest/30 bg-ink/95 p-4 text-cream shadow-[0_18px_40px_-12px_rgba(26,34,24,0.6)] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase">
            <span className="size-2 animate-pulse rounded-full bg-terracotta" aria-hidden="true" />
            {t.demoLabel} · {index + 1}/{DEMO_STEPS.length}
          </p>
          <button type="button" onClick={onStop} className="min-h-9 rounded-full border border-cream/30 px-3 text-sm font-semibold hover:bg-cream/10">
            ✕ {t.stopDemo}
          </button>
        </div>
        <p key={step} className="animate-rise-in mt-2 text-lg leading-snug font-semibold">
          {caption[step]}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {DEMO_STEPS.map((s, i) => (
              <span key={s} className={`h-1.5 rounded-full transition-all ${i <= index ? "w-6 bg-terracotta" : "w-3 bg-cream/30"}`} />
            ))}
          </div>
          {step === "done" ? (
            <button type="button" onClick={onTry} className="min-h-11 rounded-xl bg-cream px-4 font-bold text-forest">
              {t.tryYourself}
            </button>
          ) : (
            <span className="text-xs text-cream/70">{t.demoTakeOver}</span>
          )}
        </div>
      </div>
    </div>
  );
}
