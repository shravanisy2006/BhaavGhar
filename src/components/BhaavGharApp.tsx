"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ExplanationResult } from "@/ai/explainer";
import { buildVerdictFacts } from "@/ai/facts";
import type { IntentResult } from "@/ai/intentParser";
import { templateExplanation } from "@/ai/templates";
import { defaultCosts } from "@/data/defaults";
import { freshnessByMandi } from "@/data/freshness";
import type { MarketDataResult } from "@/data/marketData";
import { getOrigin } from "@/data/origins";
import { decide } from "@/engine/decide";
import { COMMODITY_NAMES, UI_TEXT } from "@/i18n";
import { applyIntent, formFromScenario, toDecisionInput, type FormState } from "@/lib/formState";
import { DEFAULT_SCENARIO, SCENARIOS, type Scenario } from "@/lib/scenarios";
import { referenceQuote } from "@/lib/verdictData";
import { DecisionInputSchema, type Commodity, type CostAssumptions, type Language } from "@/schemas/domain";
import { STEPS, useHashStep, type Step } from "./app/useHashStep";
import { useLiveDemo } from "./app/useLiveDemo";
import { useMarketData } from "./app/useMarketData";
import { DemoBar } from "./DemoBar";
import { HarvestBackdrop } from "./HarvestBackdrop";
import { CostsStep } from "./steps/CostsStep";
import { DetailsStep } from "./steps/DetailsStep";
import { ResultStep } from "./steps/ResultStep";
import type { AiState } from "./SummaryCard";
import { StepNav, TopBar } from "./TopBar";
import { WelcomeScreen } from "./WelcomeScreen";

interface Props {
  initialMarket: MarketDataResult;
  nowIso: string;
  aiAvailable: boolean;
}

/** App state and the step router. Each step's layout lives in ./steps. */
export function BhaavGharApp({ initialMarket, nowIso, aiAvailable }: Props) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [step, go] = useHashStep();
  const [language, setLanguage] = useState<Language>("en");
  const [form, setForm] = useState<FormState>(() => formFromScenario(DEFAULT_SCENARIO));
  const [scenarioId, setScenarioId] = useState<Scenario["id"] | undefined>(undefined);
  const [costs, setCosts] = useState<CostAssumptions>(() => defaultCosts(DEFAULT_SCENARIO.commodity));
  const [ai, setAi] = useState<{ key: string; state: AiState }>({ key: "", state: { status: "idle" } });
  const { market, failed: marketFailed } = useMarketData(initialMarket, form.commodity);

  const t = UI_TEXT[language];
  const origin = getOrigin(form.originId);

  // Latest form, for async code (voice, the live demo) that must not read stale closures.
  const formRef = useRef(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  /**
   * Replace the whole form. Costs go back to the crop's defaults when the crop
   * changes or when asked (a crop card, an example, the demo); a sentence that
   * only fills fields keeps the farmer's cost settings.
   */
  const loadForm = useCallback((next: FormState, opts: { scenario?: Scenario["id"]; resetCosts?: boolean } = {}) => {
    if (opts.resetCosts || next.commodity !== formRef.current.commodity) setCosts(defaultCosts(next.commodity));
    formRef.current = next;
    setForm(next);
    setScenarioId(opts.scenario);
  }, []);
  const resetTo = useCallback((next: FormState) => loadForm(next, { resetCosts: true }), [loadForm]);

  const patchForm = useCallback((patch: Partial<FormState>) => {
    setForm((f) => ({ ...f, ...patch }));
    setScenarioId(undefined);
  }, []);

  const changeCommodity = useCallback((commodity: Commodity) => resetTo({ ...formRef.current, commodity }), [resetTo]);

  const applyScenario = useCallback(
    (s: Scenario) => {
      loadForm(formFromScenario(s), { scenario: s.id, resetCosts: true });
      go("details");
    },
    [go, loadForm],
  );

  // A crop card on the start page opens the details page with that crop selected.
  const pickCrop = useCallback(
    (commodity: Commodity) => {
      changeCommodity(commodity);
      go("details");
    },
    [changeCommodity, go],
  );

  // A spoken or typed sentence updates the real form fields straight away.
  const applyParsed = useCallback(
    (r: IntentResult) => {
      loadForm(applyIntent(formRef.current, r));
      if (r.intent.detectedLanguage) setLanguage(r.intent.detectedLanguage);
    },
    [loadForm],
  );

  const rawInput = toDecisionInput(form, costs);
  const inputKey = JSON.stringify(rawInput);
  const validation = DecisionInputSchema.safeParse(rawInput);
  const invalid = new Set(validation.success ? [] : validation.error.issues.map((i) => String(i.path[0])));

  const verdict = useMemo(() => {
    if (!validation.success || !market || !origin) return undefined;
    try {
      return decide(validation.data, market.quotes, origin.distancesKm);
    } catch {
      return undefined;
    }
    // inputKey captures every input that affects the verdict.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputKey, market, origin]);

  const freshness = useMemo(() => freshnessByMandi(market?.quotes ?? [], now), [market, now]);
  const template = useMemo(
    () => (verdict ? templateExplanation(buildVerdictFacts(verdict, language, now).facts) : undefined),
    [verdict, language, now],
  );

  const aiKey = `${inputKey}|${language}`;
  const aiState: AiState = ai.key === aiKey ? ai.state : { status: "idle" };

  // The live demo reads the latest verdict and language after each pause.
  const latestRef = useRef({ form, verdict, language });
  useEffect(() => {
    latestRef.current = { form, verdict, language };
  }, [form, verdict, language]);
  const latest = useCallback(() => ({ ...latestRef.current, form: formRef.current }), []);
  const { demo, start: startDemo, stop: stopDemo } = useLiveDemo({ go, loadForm: resetTo, applyParsed, setCosts, latest });

  async function rewriteWithAi() {
    const key = aiKey;
    setAi({ key, state: { status: "loading" } });
    try {
      const res = await fetch("/api/decide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: rawInput, language }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { explanation: ExplanationResult };
      setAi({ key, state: { status: "done", result: body.explanation } });
    } catch {
      setAi({ key, state: { status: "error" } });
    }
  }

  const reference = verdict ? referenceQuote(verdict) : undefined;
  const distances: Readonly<Record<string, number>> = origin?.distancesKm ?? {};
  const sceneIndex = (STEPS.indexOf(step) + (scenarioId ? SCENARIOS.findIndex((s) => s.id === scenarioId) : 0)) % 5;

  // Result and costs need a computed verdict; otherwise stay on the details step.
  const shown: Step = (step === "result" || step === "costs") && !verdict ? "details" : step;

  if (shown === "welcome") {
    return (
      <>
        <HarvestBackdrop sceneIndex={0} strong />
        <div lang={language}>
          <WelcomeScreen
            t={t}
            language={language}
            onLanguage={setLanguage}
            onStart={() => go("details")}
            onPickCrop={pickCrop}
            onExample={applyScenario}
            onDemo={() => void startDemo()}
          />
        </div>
      </>
    );
  }

  const stepIndex = (shown === "details" ? 0 : shown === "result" ? 1 : 2) as 0 | 1 | 2;
  const notReady = !market
    ? marketFailed
      ? t.noData
      : t.loading
    : form.quantity.trim() === "" || !invalid.size
      ? t.liveCalcEmpty
      : t.fixInputs;

  return (
    <>
      <HarvestBackdrop sceneIndex={sceneIndex} />
      <div lang={language} className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-5 px-3 pt-4 pb-6 sm:px-6 sm:pt-6">
        <TopBar
          t={t}
          language={language}
          onLanguage={setLanguage}
          onHome={() => go("welcome")}
          provenance={
            market ? { origin: market.origin, asOfDate: reference?.asOfDate, freshness: reference ? freshness[reference.mandiId] : undefined } : undefined
          }
        />
        <StepNav t={t} current={stepIndex} onGo={(i) => go(i === 0 ? "details" : i === 1 ? "result" : "costs")} />

        {shown === "details" ? (
          <DetailsStep
            t={t}
            language={language}
            form={form}
            invalid={invalid}
            verdict={verdict}
            notReady={notReady}
            distances={distances}
            freshness={freshness}
            scenarioId={scenarioId}
            demo={demo}
            onScenario={applyScenario}
            onStartDemo={() => void startDemo()}
            onChange={patchForm}
            onCommodityChange={changeCommodity}
            onParsed={applyParsed}
            onShowResult={() => go("result")}
          />
        ) : null}

        {shown === "result" && verdict ? (
          <ResultStep t={t} verdict={verdict} distances={distances} freshness={freshness} onBack={() => go("details")} onNext={() => go("costs")} />
        ) : null}

        {shown === "costs" && verdict && template && market && origin ? (
          <CostsStep
            t={t}
            language={language}
            verdict={verdict}
            form={form}
            costs={costs}
            defaults={defaultCosts(form.commodity)}
            market={market}
            freshness={freshness}
            template={template}
            shareTitle={`BhaavGhar · ${form.quantity} ${t.quintals} ${COMMODITY_NAMES[language][form.commodity]} · ${origin.name}`}
            ai={aiState}
            aiAvailable={aiAvailable}
            onCosts={(patch) => {
              setCosts((c) => ({ ...c, ...patch }));
              setScenarioId(undefined);
            }}
            onResetCosts={() => setCosts(defaultCosts(form.commodity))}
            onForm={patchForm}
            onRewrite={() => void rewriteWithAi()}
            onBack={() => go("result")}
            onEdit={() => go("details")}
            onStartOver={() => go("welcome")}
          />
        ) : null}

        <footer className={`text-center text-xs text-sage ${demo ? "pb-40" : ""}`}>{t.footer}</footer>
      </div>
      {demo ? (
        <DemoBar
          t={t}
          step={demo.step}
          verdict={verdict}
          onStop={stopDemo}
          onTry={() => {
            stopDemo();
            go("details");
          }}
        />
      ) : null}
    </>
  );
}
