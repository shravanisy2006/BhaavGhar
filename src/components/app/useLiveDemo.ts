"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { IntentResult } from "@/ai/intentParser";
import { DEMO, UI } from "@/config";
import { defaultCosts } from "@/data/defaults";
import type { Verdict } from "@/engine/types";
import { UI_TEXT } from "@/i18n";
import { formFromScenario, type FormState } from "@/lib/formState";
import { DEFAULT_SCENARIO } from "@/lib/scenarios";
import type { CostAssumptions, Language } from "@/schemas/domain";
import type { DemoStep } from "../DemoBar";
import type { Step } from "./useHashStep";

export interface DemoState {
  readonly step: DemoStep;
  readonly text?: string;
  readonly parsed?: IntentResult;
}

/** The demo starts from a different crop and village, so the self-filling is visible. */
const DEMO_START: FormState = { ...formFromScenario(DEFAULT_SCENARIO), commodity: "tur", quantity: "", originId: "baramati", buyers: [] };

interface Controls {
  go: (s: Step) => void;
  /** Replace the whole form (and reset costs for its crop). */
  loadForm: (form: FormState) => void;
  applyParsed: (r: IntentResult) => void;
  setCosts: (update: (c: CostAssumptions) => CostAssumptions) => void;
  /** Latest values, read after each await so the demo never acts on a stale screen. */
  latest: () => { form: FormState; verdict: Verdict | undefined; language: Language };
}

/**
 * Plays the real app by itself: types a sentence, parses it with the real API,
 * shows the answer, slides truck hire past the flip point and opens the message.
 * Any tap or key press outside the caption bar hands control back.
 */
export function useLiveDemo({ go, loadForm, applyParsed, setCosts, latest }: Controls) {
  const [demo, setDemo] = useState<DemoState | null>(null);
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current += 1;
    setDemo(null);
  }, []);

  const start = useCallback(async () => {
    const id = ++run.current;
    const alive = () => run.current === id;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
    const scrollTo = (el: string) => document.getElementById(el)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    const sentence = UI_TEXT[latest().language].demoSentence;

    loadForm(DEMO_START);
    go("details");
    setDemo({ step: "type", text: "" });
    await wait(DEMO.beforeTyping);

    // 1. Type the farmer's sentence.
    for (let i = 1; i <= sentence.length; i += reduce ? sentence.length : 1) {
      if (!alive()) return;
      setDemo({ step: "type", text: sentence.slice(0, i) });
      await wait(reduce ? 0 : DEMO.perCharacter);
    }
    await wait(DEMO.afterTyping);
    if (!alive()) return;

    // 2. Parse it with the real API and fill the form.
    let parsed: IntentResult;
    try {
      const res = await fetch("/api/parse", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: sentence }) });
      if (!res.ok) throw new Error(String(res.status));
      parsed = (await res.json()) as IntentResult;
    } catch {
      stop();
      return;
    }
    if (!alive()) return;
    applyParsed(parsed);
    setDemo({ step: "fill", text: sentence, parsed });
    await wait(DEMO.beforeScroll);
    scrollTo("live-calc");
    await wait(DEMO.showFill);
    if (!alive()) return;

    // 3. The answer.
    go("result");
    setDemo({ step: "result" });
    await wait(DEMO.showResult);
    if (!alive()) return;

    // 4. Slide truck hire down past the flip point, then back.
    go("costs");
    setDemo({ step: "slider" });
    await wait(DEMO.beforeSlider);
    if (!alive()) return;
    scrollTo("cost-truck");
    await wait(DEMO.afterScroll);
    const startRate = defaultCosts(latest().form.commodity).vehicleRatePerKm;
    const flip = latest().verdict?.flipPoints.find((f) => f.parameter === "vehicleRatePerKm" && f.runnerUpWinsWhen === "below");
    const threshold = flip?.thresholdValue ?? startRate - DEMO.fallbackSliderDrop;
    const target = Math.max(UI.sliders.vehicleRatePerKm.min, Math.floor(threshold) - DEMO.sliderOvershoot);
    for (let r = startRate - 1; r >= target; r -= 1) {
      if (!alive()) return;
      setCosts((c) => ({ ...c, vehicleRatePerKm: r }));
      if (r < threshold) setDemo({ step: "flip" });
      await wait(reduce ? 0 : DEMO.perSliderStep);
    }
    setDemo({ step: "flip" });
    await wait(DEMO.showFlip);
    if (!alive()) return;
    setCosts((c) => ({ ...c, vehicleRatePerKm: startRate }));

    // 5. The ready-made message.
    setDemo({ step: "message" });
    await wait(DEMO.beforeMessageScroll);
    scrollTo("summary");
    await wait(DEMO.showMessage);
    if (!alive()) return;
    setDemo({ step: "done" });
  }, [applyParsed, go, latest, loadForm, setCosts, stop]);

  const active = demo !== null;
  useEffect(() => {
    if (!active) return;
    const takeOver = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-demo-bar]")) return;
      stop();
    };
    window.addEventListener("pointerdown", takeOver, true);
    window.addEventListener("keydown", takeOver, true);
    return () => {
      window.removeEventListener("pointerdown", takeOver, true);
      window.removeEventListener("keydown", takeOver, true);
    };
  }, [active, stop]);

  return { demo, start, stop };
}
