"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
import { DEFAULT_SCENARIO, SCENARIOS, type Scenario } from "@/lib/scenarios";
import { buildShareText } from "@/lib/shareText";
import { DecisionInputSchema, type Commodity, type CostAssumptions, type DecisionInputRaw, type Language } from "@/schemas/domain";
import { CostSliders } from "./CostSliders";
import { ExplanationPanel, type AiState } from "./ExplanationPanel";
import { HarvestBackdrop } from "./HarvestBackdrop";
import { UI_TEXT } from "./i18n";
import { DetailsCard, TellUsCard, type FormState } from "./InputPanel";
import { ShareCard } from "./ShareCard";
import { TopBar } from "./TopBar";
import { Card } from "./ui";
import { optionName, VerdictHero } from "./VerdictHero";
import { Waterfall } from "./Waterfall";

interface Props {
  initialMarket: MarketDataResult;
  nowIso: string;
  aiAvailable: boolean;
}

const toNumber = (s: string) => (s.trim() === "" ? Number.NaN : Number(s.replace(/,/g, "")));

function formFromScenario(s: Scenario): FormState {
  return {
    commodity: s.commodity,
    quantity: String(s.quantityQtl),
    originId: s.originId,
    grade: s.grade,
    offer: s.localOfferPerQtl ? String(s.localOfferPerQtl) : "",
    poolOn: s.sharedTruckPoolQtl !== undefined,
    pool: String(s.sharedTruckPoolQtl ?? 100),
  };
}

export function BhaavGharApp({ initialMarket, nowIso, aiAvailable }: Props) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [language, setLanguage] = useState<Language>("en");
  const [form, setForm] = useState<FormState>(() => formFromScenario(DEFAULT_SCENARIO));
  const [scenarioId, setScenarioId] = useState<Scenario["id"] | undefined>(DEFAULT_SCENARIO.id);
  const [costs, setCosts] = useState<CostAssumptions>(() => defaultCosts(DEFAULT_SCENARIO.commodity));
  const [markets, setMarkets] = useState<Partial<Record<Commodity, MarketDataResult>>>({ [initialMarket.commodity]: initialMarket });
  const [marketError, setMarketError] = useState<Partial<Record<Commodity, boolean>>>({});
  const [ai, setAi] = useState<{ key: string; state: AiState }>({ key: "", state: { status: "idle" } });
  const [heroVisible, setHeroVisible] = useState(true);

  const t = UI_TEXT[language];
  const market = markets[form.commodity];
  const origin = getOrigin(form.originId);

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

  const applyScenario = useCallback((s: Scenario) => {
    setForm(formFromScenario(s));
    setCosts(defaultCosts(s.commodity));
    setScenarioId(s.id);
  }, []);

  const applyParsed = useCallback(
    (r: IntentResult) => {
      const i = r.intent;
      if (i.commodity) changeCommodity(i.commodity);
      setForm((f) => ({
        ...f,
        ...(i.quantityQtl ? { quantity: String(i.quantityQtl) } : {}),
        ...(r.originId ? { originId: r.originId } : {}),
        ...(i.qualityGrade ? { grade: i.qualityGrade } : {}),
        ...(i.localBuyerOfferPerQtl ? { offer: String(i.localBuyerOfferPerQtl) } : {}),
        ...(i.sharedTruckPoolQtl ? { poolOn: true, pool: String(i.sharedTruckPoolQtl) } : {}),
      }));
      setScenarioId(undefined);
      if (i.detectedLanguage) setLanguage(i.detectedLanguage);
      if (r.missingFields.length === 0) {
        window.setTimeout(() => document.getElementById("verdict")?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
      }
    },
    [changeCommodity],
  );

  const rawInput: DecisionInputRaw = {
    commodity: form.commodity,
    quantityQtl: toNumber(form.quantity),
    originId: form.originId,
    qualityGrade: form.grade,
    gradeIsEstimated: true,
    ...(form.offer.trim() ? { localBuyerOfferPerQtl: toNumber(form.offer) } : {}),
    ...(form.poolOn ? { sharedTruckPoolQtl: toNumber(form.pool) } : {}),
    costs,
  };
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

  const winnerId = verdict?.winner.optionId;
  // The mobile sticky bar only appears once the verdict card has scrolled out of view.
  useEffect(() => {
    const hero = document.getElementById("verdict");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry?.isIntersecting ?? false), { threshold: 0.15 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [winnerId]);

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

  async function explainWithAi() {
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

  // Provenance pill: the oldest reference date among the options being compared.
  const compared = verdict ? [verdict.winner, verdict.runnerUp].flatMap((r) => (r?.quote ? [r.quote] : [])) : [];
  const oldest = [...compared].sort((a, b) => a.asOfDate.localeCompare(b.asOfDate))[0];

  const shownExplanation = aiState.status === "done" ? aiState.result.explanation : template;
  const shareText =
    verdict && shownExplanation && origin
      ? buildShareText(shownExplanation, {
          title: `BhaavGhar · ${form.quantity} ${t.qtl} ${COMMODITY_NAMES[language][form.commodity]} · ${origin.name}`,
        })
      : "";
  const distances: Readonly<Record<string, number>> = origin?.distancesKm ?? {};
  const sceneIndex = Math.max(0, SCENARIOS.findIndex((s) => s.id === scenarioId));

  return (
    <>
      <HarvestBackdrop sceneIndex={scenarioId ? sceneIndex : SCENARIOS.length} />
      <div lang={language} className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-5 px-3 pt-4 pb-24 sm:px-6 sm:pt-6 lg:pb-10">
        <TopBar
          t={t}
          language={language}
          onLanguage={setLanguage}
          activeScenario={scenarioId}
          onScenario={applyScenario}
          provenance={
            market
              ? { origin: market.origin, asOfDate: oldest?.asOfDate, freshness: oldest ? freshness[oldest.mandiId] : undefined }
              : undefined
          }
        />

        {/* Mobile: one column, verdict first. Desktop: inputs left, verdict stage right. */}
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-6">
          <div className="contents lg:flex lg:flex-col lg:gap-5">
            <div className="max-lg:order-2">
              <TellUsCard t={t} language={language} onParsed={applyParsed} />
            </div>
            <div className="max-lg:order-3">
              <DetailsCard t={t} language={language} form={form} invalid={invalid} onChange={patchForm} onCommodityChange={changeCommodity} />
            </div>
            <div className="max-lg:order-4">
              <CostSliders
                t={t}
                costs={costs}
                defaults={defaultCosts(form.commodity)}
                verdict={verdict}
                onChange={(patch) => {
                  setCosts((c) => ({ ...c, ...patch }));
                  setScenarioId(undefined);
                }}
                onReset={() => setCosts(defaultCosts(form.commodity))}
              />
            </div>
          </div>

          <div className="contents lg:flex lg:flex-col lg:gap-5">
            <div className="max-lg:order-1">
              {!market ? (
                <Card>
                  <p>{marketError[form.commodity] ? t.noData : t.loading}</p>
                </Card>
              ) : verdict ? (
                <VerdictHero
                  t={t}
                  verdict={verdict}
                  distances={distances}
                  aiHeadline={aiState.status === "done" && aiState.result.method === "gemini" ? aiState.result.explanation.headline : undefined}
                />
              ) : (
                <Card>
                  <p className="text-terracotta-ink">{invalid.size ? t.fixInputs : t.noData}</p>
                </Card>
              )}
            </div>
            {verdict && template ? (
              <>
                <div className="max-lg:order-5">
                  <Waterfall t={t} verdict={verdict} />
                </div>
                <div className="max-lg:order-6">
                  <ExplanationPanel t={t} template={template} ai={aiState} aiAvailable={aiAvailable} onExplain={() => void explainWithAi()} />
                </div>
                <div className="max-lg:order-7">
                  <ShareCard t={t} text={shareText} />
                </div>
              </>
            ) : null}
          </div>
        </div>

        <footer className="text-center text-xs text-sage">{t.footer}</footer>
      </div>

      {verdict && !heroVisible ? (
        <a
          href="#verdict"
          className="fixed inset-x-3 bottom-3 z-10 flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-forest/30 bg-card/95 px-4 py-2 shadow-[0_8px_24px_-8px_rgba(26,34,24,0.35)] backdrop-blur lg:hidden"
        >
          <span className="truncate font-bold">✅ {optionName(verdict.winner, t)}</span>
          <span className="shrink-0 text-lg font-extrabold text-forest tabular-nums">
            {formatRupees(verdict.winner.netPerQtl)}
            <span className="text-sm">{t.perQtl}</span>
            {verdict.traps.length ? " ⚠️" : ""}
          </span>
        </a>
      ) : null}
    </>
  );
}
