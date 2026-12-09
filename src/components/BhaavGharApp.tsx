"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ExplanationResult } from "@/ai/explainer";
import { buildVerdictFacts, COMMODITY_NAMES } from "@/ai/facts";
import type { IntentResult } from "@/ai/intentParser";
import { templateExplanation } from "@/ai/templates";
import { defaultCosts } from "@/data/defaults";
import { classifyFreshness } from "@/data/freshness";
import type { MarketDataResult } from "@/data/marketData";
import { getOrigin } from "@/data/origins";
import { decide } from "@/engine/decide";
import { formatRupees } from "@/lib/format";
import { applyIntent, formFromScenario, toDecisionInput, type FormState } from "@/lib/formState";
import { DEFAULT_SCENARIO, SCENARIOS, type Scenario } from "@/lib/scenarios";
import { DecisionInputSchema, type Commodity, type CostAssumptions, type Language } from "@/schemas/domain";
import { CostBreakdown } from "./CostBreakdown";
import { DemoBar, type DemoStep } from "./DemoBar";
import { CostCard } from "./CostCard";
import { HarvestBackdrop } from "./HarvestBackdrop";
import { UI_TEXT } from "./i18n";
import { InputCard } from "./InputCard";
import { optionName } from "./labels";
import { MarketTable } from "./MarketTable";
import { SummaryCard, type AiState } from "./SummaryCard";
import { ScenarioPills, StepNav, TopBar } from "./TopBar";
import { VerdictHero } from "./VerdictHero";
import { WelcomeScreen } from "./WelcomeScreen";

interface Props {
  initialMarket: MarketDataResult;
  nowIso: string;
  aiAvailable: boolean;
}

const STEPS = ["welcome", "details", "result", "costs"] as const;
type Step = (typeof STEPS)[number];
const isStep = (s: string): s is Step => (STEPS as readonly string[]).includes(s);

function Panel({ title, hint, children, className = "", id }: { title?: string; hint?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 rounded-3xl border border-line bg-card p-5 shadow-sm ${className}`}>
      {title ? <h2 className={`font-display text-xl font-bold ${hint ? "" : "mb-3"}`}>{title}</h2> : null}
      {hint ? <p className="mt-1 mb-3 text-sm text-sage">{hint}</p> : null}
      {children}
    </section>
  );
}

/** Bottom action bar. Sticky (follows the scroll) unless it would cover content the farmer needs. */
function ActionBar({ children, sticky = true }: { children: ReactNode; sticky?: boolean }) {
  return (
    <div className={`${sticky ? "sticky bottom-3 z-10" : ""} mt-2 flex gap-2 rounded-2xl border border-line bg-card/95 p-2 shadow-[0_10px_30px_-12px_rgba(26,34,24,0.45)] backdrop-blur`}>
      {children}
    </div>
  );
}

const PRIMARY = "min-h-13 flex-1 rounded-xl bg-forest px-5 text-lg font-bold text-cream transition-opacity disabled:opacity-40";
const SECONDARY = "min-h-13 rounded-xl border border-line px-4 font-semibold hover:border-sage";

export function BhaavGharApp({ initialMarket, nowIso, aiAvailable }: Props) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [step, setStep] = useState<Step>("welcome");
  const [language, setLanguage] = useState<Language>("en");
  const [form, setForm] = useState<FormState>(() => formFromScenario(DEFAULT_SCENARIO));
  const [scenarioId, setScenarioId] = useState<Scenario["id"] | undefined>(undefined);
  const [costs, setCosts] = useState<CostAssumptions>(() => defaultCosts(DEFAULT_SCENARIO.commodity));
  const [markets, setMarkets] = useState<Partial<Record<Commodity, MarketDataResult>>>({ [initialMarket.commodity]: initialMarket });
  const [marketError, setMarketError] = useState<Partial<Record<Commodity, boolean>>>({});
  const [ai, setAi] = useState<{ key: string; state: AiState }>({ key: "", state: { status: "idle" } });

  const t = UI_TEXT[language];
  const market = markets[form.commodity];
  const origin = getOrigin(form.originId);

  // Steps live in the URL hash, so the phone's back button moves back a step.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setStep(isStep(h) ? h : "welcome");
      window.scrollTo({ top: 0 });
    };
    const id = window.setTimeout(read, 0);
    window.addEventListener("hashchange", read);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("hashchange", read);
    };
  }, []);
  const go = useCallback((s: Step) => {
    window.location.hash = s === "welcome" ? "" : s;
  }, []);

  // Fetch reference prices the first time each crop is selected.
  useEffect(() => {
    if (markets[form.commodity]) return;
    const controller = new AbortController();
    fetch(`/api/market?commodity=${form.commodity}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<MarketDataResult>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => setMarkets((m) => ({ ...m, [data.commodity]: data })))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) setMarketError((m) => ({ ...m, [form.commodity]: true }));
      });
    return () => controller.abort();
  }, [form.commodity, markets]);

  const patchForm = useCallback((patch: Partial<FormState>) => {
    setForm((f) => ({ ...f, ...patch }));
    setScenarioId(undefined);
  }, []);

  const changeCommodity = useCallback((commodity: Commodity) => {
    setForm((f) => ({ ...f, commodity }));
    setCosts(defaultCosts(commodity));
    setScenarioId(undefined);
  }, []);

  const applyScenario = useCallback(
    (s: Scenario) => {
      setForm(formFromScenario(s));
      setCosts(defaultCosts(s.commodity));
      setScenarioId(s.id);
      go("details");
    },
    [go],
  );

  // A crop card on the start page opens the details page with that crop selected.
  const pickCrop = useCallback(
    (commodity: Commodity) => {
      setForm((f) => ({ ...f, commodity }));
      setCosts(defaultCosts(commodity));
      setScenarioId(undefined);
      go("details");
    },
    [go],
  );

  // Latest form and verdict, for async code (the live demo) that must not read stale closures.
  const formRef = useRef(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  // A spoken or typed sentence updates the real form fields straight away.
  const applyParsed = useCallback((r: IntentResult) => {
    const current = formRef.current;
    const next = applyIntent(current, r);
    if (next.commodity !== current.commodity) setCosts(defaultCosts(next.commodity));
    formRef.current = next;
    setForm(next);
    setScenarioId(undefined);
    if (r.intent.detectedLanguage) setLanguage(r.intent.detectedLanguage);
  }, []);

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

  const freshness = useMemo(
    () => Object.fromEntries((market?.quotes ?? []).map((q) => [q.mandiId, classifyFreshness(q.asOfDate, now)] as const)),
    [market, now],
  );

  const template = useMemo(
    () => (verdict ? templateExplanation(buildVerdictFacts(verdict, language, now).facts) : undefined),
    [verdict, language, now],
  );

  const aiKey = `${inputKey}|${language}`;
  const aiState: AiState = ai.key === aiKey ? ai.state : { status: "idle" };

  // ---------- Live demo: plays the real app by itself, step by step ----------
  const [demo, setDemo] = useState<{ step: DemoStep; text?: string; parsed?: IntentResult } | null>(null);
  const demoRun = useRef(0);
  const verdictRef = useRef(verdict);
  const languageRef = useRef(language);
  useEffect(() => {
    verdictRef.current = verdict;
    languageRef.current = language;
  }, [verdict, language]);

  const stopDemo = useCallback(() => {
    demoRun.current += 1;
    setDemo(null);
  }, []);

  const runDemo = useCallback(async () => {
    const run = ++demoRun.current;
    const alive = () => demoRun.current === run;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
    const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    const sentence = UI_TEXT[languageRef.current].demoSentence;

    // Start from a different crop and village, so the self-filling is visible.
    const start = { ...formFromScenario(DEFAULT_SCENARIO), commodity: "tur" as const, quantity: "", originId: "baramati", buyers: [] };
    formRef.current = start;
    setForm(start);
    setCosts(defaultCosts("tur"));
    setScenarioId(undefined);
    go("details");
    setDemo({ step: "type", text: "" });
    await wait(1200);

    // 1. Type the farmer's sentence.
    for (let i = 1; i <= sentence.length; i += reduce ? sentence.length : 1) {
      if (!alive()) return;
      setDemo({ step: "type", text: sentence.slice(0, i) });
      await wait(reduce ? 0 : 45);
    }
    await wait(700);
    if (!alive()) return;

    // 2. Parse it with the real API and fill the form.
    let parsed: IntentResult;
    try {
      const res = await fetch("/api/parse", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: sentence }) });
      if (!res.ok) throw new Error(String(res.status));
      parsed = (await res.json()) as IntentResult;
    } catch {
      stopDemo();
      return;
    }
    if (!alive()) return;
    applyParsed(parsed);
    setDemo({ step: "fill", text: sentence, parsed });
    await wait(400);
    scrollTo("live-calc");
    await wait(4500);
    if (!alive()) return;

    // 3. The answer.
    go("result");
    setDemo({ step: "result" });
    await wait(6500);
    if (!alive()) return;

    // 4. Slide truck hire down past the flip point, then back.
    go("costs");
    setDemo({ step: "slider" });
    await wait(1500);
    if (!alive()) return;
    scrollTo("cost-truck");
    await wait(1000);
    const startRate = formRef.current ? defaultCosts(formRef.current.commodity).vehicleRatePerKm : 40;
    const flip = verdictRef.current?.flipPoints.find((f) => f.parameter === "vehicleRatePerKm" && f.runnerUpWinsWhen === "below");
    const threshold = flip?.thresholdValue ?? startRate - 8;
    const target = Math.max(10, Math.floor(threshold) - 2);
    for (let r = startRate - 1; r >= target; r -= 1) {
      if (!alive()) return;
      setCosts((c) => ({ ...c, vehicleRatePerKm: r }));
      if (r < threshold) setDemo({ step: "flip" });
      await wait(reduce ? 0 : 230);
    }
    setDemo({ step: "flip" });
    await wait(5000);
    if (!alive()) return;
    setCosts((c) => ({ ...c, vehicleRatePerKm: startRate }));

    // 5. The ready-made message.
    setDemo({ step: "message" });
    await wait(600);
    scrollTo("summary");
    await wait(6500);
    if (!alive()) return;
    setDemo({ step: "done" });
  }, [applyParsed, go, stopDemo]);

  // Any tap or key press outside the caption bar hands control back to the user.
  const demoActive = demo !== null;
  useEffect(() => {
    if (!demoActive) return;
    const takeOver = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-demo-bar]")) return;
      stopDemo();
    };
    window.addEventListener("pointerdown", takeOver, true);
    window.addEventListener("keydown", takeOver, true);
    return () => {
      window.removeEventListener("pointerdown", takeOver, true);
      window.removeEventListener("keydown", takeOver, true);
    };
  }, [demoActive, stopDemo]);

  const demoBar = demo ? (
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
  ) : null;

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

  // Data pill: the oldest reference date among the options being compared.
  const compared = verdict ? [verdict.winner, verdict.runnerUp].flatMap((r) => (r?.quote ? [r.quote] : [])) : [];
  const oldest = [...compared].sort((a, b) => a.asOfDate.localeCompare(b.asOfDate))[0];
  const distances: Readonly<Record<string, number>> = origin?.distancesKm ?? {};
  const sceneIndex = step === "welcome" ? 0 : (STEPS.indexOf(step) + (scenarioId ? SCENARIOS.findIndex((s) => s.id === scenarioId) : 0)) % 5;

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
            onDemo={() => void runDemo()}
          />
        </div>
      </>
    );
  }

  const stepIndex = (shown === "details" ? 0 : shown === "result" ? 1 : 2) as 0 | 1 | 2;
  const notReady = !market
    ? marketError[form.commodity]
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
          provenance={market ? { origin: market.origin, asOfDate: oldest?.asOfDate, freshness: oldest ? freshness[oldest.mandiId] : undefined } : undefined}
        />
        <StepNav t={t} current={stepIndex} onGo={(i) => go(i === 0 ? "details" : i === 1 ? "result" : "costs")} />

        {shown === "details" ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ScenarioPills t={t} active={scenarioId} onPick={applyScenario} />
              {!demo ? (
                <button type="button" onClick={() => void runDemo()} className="min-h-10 shrink-0 rounded-full border border-forest bg-forest-soft px-4 text-sm font-bold text-forest hover:bg-forest hover:text-cream">
                  {t.liveDemo}
                </button>
              ) : null}
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
              <InputCard
                t={t}
                language={language}
                form={form}
                invalid={invalid}
                onChange={patchForm}
                onCommodityChange={changeCommodity}
                onParsed={applyParsed}
                demo={demo && (demo.step === "type" || demo.step === "fill") ? { text: demo.text ?? "", parsed: demo.parsed } : undefined}
              />
              <div className="lg:sticky lg:top-4">
                <Panel id="live-calc" title={`🧮 ${t.liveCalc}`} hint={t.liveCalcHint}>
                  {verdict ? <MarketTable t={t} verdict={verdict} distances={distances} freshness={freshness} /> : <p className="text-sage">{notReady}</p>}
                </Panel>
              </div>
            </div>
            <ActionBar>
              <button type="button" className={PRIMARY} disabled={!verdict} onClick={() => go("result")}>
                {t.showResult}
              </button>
            </ActionBar>
          </>
        ) : null}

        {shown === "result" && verdict ? (
          <>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-start">
              <VerdictHero t={t} verdict={verdict} distances={distances} freshness={freshness} />
              <Panel title={t.howCompare}>
                <MarketTable t={t} verdict={verdict} distances={distances} freshness={freshness} showVerdict />
                <p className="mt-3 text-xs text-sage">💵 {t.paymentNote}</p>
              </Panel>
            </div>
            <ActionBar>
              <button type="button" className={SECONDARY} onClick={() => go("details")}>
                {t.back}
              </button>
              <button type="button" className={PRIMARY} onClick={() => go("costs")}>
                {t.seeCosts}
              </button>
            </ActionBar>
          </>
        ) : null}

        {shown === "costs" && verdict && template && market && origin ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold">{t.costsPageTitle}</h1>
                <p className="text-sm text-sage">{t.costsPageHint}</p>
              </div>
              {/* Live answer while costs change */}
              <p key={verdict.winner.optionId} className="animate-flip-pulse rounded-2xl bg-forest px-4 py-2 font-bold text-cream tabular-nums">
                ✅ {optionName(verdict.winner, t)} · {formatRupees(verdict.winner.netPerQtl)}
                {t.perQtl}
              </p>
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-start">
              <div className="flex flex-col gap-5">
                <CostCard
                  t={t}
                  costs={costs}
                  defaults={defaultCosts(form.commodity)}
                  verdict={verdict}
                  onChange={(patch) => {
                    setCosts((c) => ({ ...c, ...patch }));
                    setScenarioId(undefined);
                  }}
                  onReset={() => setCosts(defaultCosts(form.commodity))}
                  mandis={(market?.quotes ?? []).map((q) => ({ id: q.mandiId, label: q.mandiName }))}
                  busyIds={form.busyMandiIds}
                  waitingCharge={form.waitingCharge}
                  onBusyChange={(busyMandiIds) => patchForm({ busyMandiIds })}
                  onWaitingChange={(waitingCharge) => patchForm({ waitingCharge })}
                />
                <CostBreakdown t={t} verdict={verdict} />
              </div>
              <div>
                <SummaryCard
                  t={t}
                  language={language}
                  verdict={verdict}
                  template={template}
                  shareTitle={`BhaavGhar · ${form.quantity} ${t.quintals} ${COMMODITY_NAMES[language][form.commodity]} · ${origin.name}`}
                  freshness={freshness}
                  marketOrigin={market.origin}
                  ai={aiState}
                  aiAvailable={aiAvailable}
                  onRewrite={() => void rewriteWithAi()}
                />
              </div>
            </div>
            <ActionBar sticky={false}>
              <button type="button" className={SECONDARY} onClick={() => go("result")}>
                {t.back}
              </button>
              <button type="button" className={`${SECONDARY} flex-1`} onClick={() => go("details")}>
                {t.editDetails}
              </button>
              <button type="button" className={SECONDARY} onClick={() => go("welcome")}>
                {t.startOver}
              </button>
            </ActionBar>
          </>
        ) : null}

        <footer className={`text-center text-xs text-sage ${demo ? "pb-40" : ""}`}>{t.footer}</footer>
      </div>
      {demoBar}
    </>
  );
}
