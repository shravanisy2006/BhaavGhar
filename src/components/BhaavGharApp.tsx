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
import { buildShareText } from "@/lib/shareText";
import {
  DecisionInputSchema,
  LANGUAGES,
  type Commodity,
  type CostAssumptions,
  type DecisionInputRaw,
  type Language,
} from "@/schemas/domain";
import { CostSliders } from "./CostSliders";
import { ExplanationPanel, type AiState } from "./ExplanationPanel";
import { FlipPoints } from "./FlipPoints";
import { LANGUAGE_LABELS, UI_TEXT } from "./i18n";
import { InputPanel, type FormState } from "./InputPanel";
import { OptionBreakdown } from "./OptionBreakdown";
import { ShareCard } from "./ShareCard";
import { Card, Segmented } from "./ui";
import { VerdictCard } from "./VerdictCard";

interface Props {
  initialMarket: MarketDataResult;
  nowIso: string;
  aiAvailable: boolean;
}

const toNumber = (s: string) => (s.trim() === "" ? Number.NaN : Number(s.replace(/,/g, "")));

export function BhaavGharApp({ initialMarket, nowIso, aiAvailable }: Props) {
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const [language, setLanguage] = useState<Language>("en");
  const [form, setForm] = useState<FormState>({
    commodity: initialMarket.commodity,
    quantity: "50",
    originId: "ausa",
    grade: "FAQ",
    offer: "",
    poolOn: false,
    pool: "100",
  });
  const [costs, setCosts] = useState<CostAssumptions>(() => defaultCosts(initialMarket.commodity));
  const [markets, setMarkets] = useState<Partial<Record<Commodity, MarketDataResult>>>({
    [initialMarket.commodity]: initialMarket,
  });
  const [marketError, setMarketError] = useState<Partial<Record<Commodity, boolean>>>({});
  const [ai, setAi] = useState<{ key: string; state: AiState }>({ key: "", state: { status: "idle" } });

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

  const patchForm = useCallback((patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch })), []);

  const changeCommodity = useCallback((commodity: Commodity) => {
    setForm((f) => ({ ...f, commodity }));
    setCosts(defaultCosts(commodity));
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
      if (i.detectedLanguage) setLanguage(i.detectedLanguage);
      // On phones the verdict sits below the form: bring it into view.
      if (r.missingFields.length === 0 && window.matchMedia("(max-width: 1023px)").matches) {
        window.setTimeout(() => document.getElementById("verdict")?.scrollIntoView({ behavior: "smooth" }), 150);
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

  const sliders = (
    <CostSliders
      t={t}
      costs={costs}
      defaults={defaultCosts(form.commodity)}
      onChange={(patch) => setCosts((c) => ({ ...c, ...patch }))}
      onReset={() => setCosts(defaultCosts(form.commodity))}
    />
  );

  const shownExplanation = aiState.status === "done" ? aiState.result.explanation : template;
  const shareText =
    verdict && shownExplanation && origin
      ? buildShareText(shownExplanation, {
          title: `BhaavGhar · ${form.quantity} ${t.qtl} ${COMMODITY_NAMES[language][form.commodity]} · ${origin.name}`,
        })
      : "";

  return (
    <div lang={language} className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-4 px-3 pt-4 pb-20 sm:px-5 sm:pt-6 lg:pb-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-leaf-700">BhaavGhar</h1>
          <p className="text-sm font-semibold">MandiSetu · {t.tagline}</p>
        </div>
        <Segmented
          label={t.languageLabel}
          value={language}
          onChange={setLanguage}
          options={LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_LABELS[l] }))}
        />
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
          <InputPanel
            t={t}
            language={language}
            form={form}
            invalid={invalid}
            onChange={patchForm}
            onCommodityChange={changeCommodity}
            onParsed={applyParsed}
          />
        </div>
        <div className="flex flex-col gap-4">
          {!market ? (
            <Card>
              <p>{marketError[form.commodity] ? t.noData : t.loading}</p>
            </Card>
          ) : verdict && template ? (
            <>
              <VerdictCard
                t={t}
                language={language}
                verdict={verdict}
                aiHeadline={aiState.status === "done" && aiState.result.method === "gemini" ? aiState.result.explanation.headline : undefined}
                freshness={freshness}
                distanceKm={verdict.winner.kind === "mandi" ? origin?.distancesKm[verdict.winner.optionId as keyof typeof origin.distancesKm] : undefined}
                marketOrigin={market.origin}
                fallbackReason={market.fallbackReason}
              />
              <ExplanationPanel t={t} template={template} ai={aiState} aiAvailable={aiAvailable} onExplain={() => void explainWithAi()} />
              <FlipPoints t={t} verdict={verdict} />
              {sliders}
              <OptionBreakdown t={t} options={verdict.ranked} distances={origin?.distancesKm ?? {}} freshness={freshness} />
              <ShareCard t={t} text={shareText} />
            </>
          ) : (
            <>
              <Card>
                <p className="text-chilli-600">{invalid.size ? t.fixInputs : t.noData}</p>
              </Card>
              {sliders}
            </>
          )}
        </div>

      </div>

      {verdict ? (
        <a
          href="#verdict"
          className="fixed inset-x-0 bottom-0 z-10 flex min-h-14 items-center justify-between gap-3 border-t-2 border-leaf-700 bg-white px-4 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] lg:hidden"
        >
          <span className="truncate font-bold">
            ✅ {verdict.winner.kind === "local" ? t.localOffer.split("(")[0] : verdict.winner.label}
          </span>
          <span className="shrink-0 text-lg font-extrabold text-leaf-700">
            {formatRupees(verdict.winner.netPerQtl)}
            <span className="text-sm">{t.perQtl}</span>
            {verdict.traps.length ? " ⚠️" : ""}
          </span>
        </a>
      ) : null}

      <footer className="pb-6 text-center text-xs text-soil-900/70">{t.footer}</footer>
    </div>
  );
}
