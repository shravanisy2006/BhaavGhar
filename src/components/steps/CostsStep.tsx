import type { Explanation } from "@/ai/templates";
import type { FreshnessInfo } from "@/data/freshness";
import type { MarketDataResult } from "@/data/marketData";
import type { Verdict } from "@/engine/types";
import { optionDisplayName, type UiText } from "@/i18n";
import { formatRupees } from "@/lib/format";
import type { FormState } from "@/lib/formState";
import type { CostAssumptions, Language } from "@/schemas/domain";
import { ActionBar, SECONDARY_BUTTON } from "../app/layout";
import { CostBreakdown } from "../CostBreakdown";
import { CostCard } from "../CostCard";
import { SummaryCard, type AiState } from "../SummaryCard";

interface Props {
  t: UiText;
  language: Language;
  verdict: Verdict;
  form: FormState;
  costs: CostAssumptions;
  defaults: CostAssumptions;
  market: MarketDataResult;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  template: Explanation;
  shareTitle: string;
  ai: AiState;
  aiAvailable: boolean;
  onCosts: (patch: Partial<CostAssumptions>) => void;
  onResetCosts: () => void;
  onForm: (patch: Partial<FormState>) => void;
  onRewrite: () => void;
  onBack: () => void;
  onEdit: () => void;
  onStartOver: () => void;
}

/** Step 3: the cost sliders, the money breakdown and the ready-made message. */
export function CostsStep({ t, language, verdict, form, costs, defaults, market, freshness, template, shareTitle, ai, aiAvailable, ...on }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">{t.costsPageTitle}</h1>
          <p className="text-sm text-sage">{t.costsPageHint}</p>
        </div>
        {/* Live answer while costs change */}
        <p key={verdict.winner.optionId} className="animate-flip-pulse rounded-2xl bg-forest px-4 py-2 font-bold text-cream tabular-nums">
          ✅ {optionDisplayName(verdict.winner, t)} · {formatRupees(verdict.winner.netPerQtl)}
          {t.perQtl}
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-5">
          <CostCard
            t={t}
            costs={costs}
            defaults={defaults}
            verdict={verdict}
            onChange={on.onCosts}
            onReset={on.onResetCosts}
            mandis={market.quotes.map((q) => ({ id: q.mandiId, label: q.mandiName }))}
            busyIds={form.busyMandiIds}
            waitingCharge={form.waitingCharge}
            onBusyChange={(busyMandiIds) => on.onForm({ busyMandiIds })}
            onWaitingChange={(waitingCharge) => on.onForm({ waitingCharge })}
          />
          <CostBreakdown t={t} verdict={verdict} />
        </div>
        <div>
          <SummaryCard
            t={t}
            language={language}
            verdict={verdict}
            template={template}
            shareTitle={shareTitle}
            freshness={freshness}
            marketOrigin={market.origin}
            ai={ai}
            aiAvailable={aiAvailable}
            onRewrite={on.onRewrite}
          />
        </div>
      </div>
      <ActionBar sticky={false}>
        <button type="button" className={SECONDARY_BUTTON} onClick={on.onBack}>
          {t.back}
        </button>
        <button type="button" className={`${SECONDARY_BUTTON} flex-1`} onClick={on.onEdit}>
          {t.editDetails}
        </button>
        <button type="button" className={SECONDARY_BUTTON} onClick={on.onStartOver}>
          {t.startOver}
        </button>
      </ActionBar>
    </>
  );
}
