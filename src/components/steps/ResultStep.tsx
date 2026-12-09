import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import type { UiText } from "@/i18n";
import { ActionBar, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON } from "../app/layout";
import { MarketTable } from "../MarketTable";
import { VerdictHero } from "../VerdictHero";

interface Props {
  t: UiText;
  verdict: Verdict;
  distances: Readonly<Record<string, number>>;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  onBack: () => void;
  onNext: () => void;
}

/** Step 2: the best place to sell, and how every option compares. */
export function ResultStep({ t, verdict, distances, freshness, onBack, onNext }: Props) {
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-start">
        <VerdictHero t={t} verdict={verdict} distances={distances} freshness={freshness} />
        <Panel title={t.howCompare}>
          <MarketTable t={t} verdict={verdict} distances={distances} freshness={freshness} showVerdict />
          <p className="mt-3 text-xs text-sage">💵 {t.paymentNote}</p>
        </Panel>
      </div>
      <ActionBar>
        <button type="button" className={SECONDARY_BUTTON} onClick={onBack}>
          {t.back}
        </button>
        <button type="button" className={PRIMARY_BUTTON} onClick={onNext}>
          {t.seeCosts}
        </button>
      </ActionBar>
    </>
  );
}
