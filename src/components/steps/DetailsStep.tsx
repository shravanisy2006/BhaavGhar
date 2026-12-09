import type { IntentResult } from "@/ai/intentParser";
import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import type { UiText } from "@/i18n";
import type { FormState } from "@/lib/formState";
import type { Scenario } from "@/lib/scenarios";
import type { Commodity, Language } from "@/schemas/domain";
import { ActionBar, Panel, PRIMARY_BUTTON } from "../app/layout";
import type { DemoState } from "../app/useLiveDemo";
import { InputCard } from "../InputCard";
import { MarketTable } from "../MarketTable";
import { ScenarioPills } from "../TopBar";

interface Props {
  t: UiText;
  language: Language;
  form: FormState;
  invalid: ReadonlySet<string>;
  verdict: Verdict | undefined;
  /** Shown in the live panel while there is no verdict yet. */
  notReady: string;
  distances: Readonly<Record<string, number>>;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  scenarioId: Scenario["id"] | undefined;
  demo: DemoState | null;
  onScenario: (s: Scenario) => void;
  onStartDemo: () => void;
  onChange: (patch: Partial<FormState>) => void;
  onCommodityChange: (c: Commodity) => void;
  onParsed: (r: IntentResult) => void;
  onShowResult: () => void;
}

/** Step 1: the crop details, with the calculation updating beside them. */
export function DetailsStep({ t, language, form, invalid, verdict, notReady, distances, freshness, scenarioId, demo, ...on }: Props) {
  const typing = demo && (demo.step === "type" || demo.step === "fill") ? { text: demo.text ?? "", parsed: demo.parsed } : undefined;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ScenarioPills t={t} active={scenarioId} onPick={on.onScenario} />
        {!demo ? (
          <button type="button" onClick={on.onStartDemo} className="min-h-10 shrink-0 rounded-full border border-forest bg-forest-soft px-4 text-sm font-bold text-forest hover:bg-forest hover:text-cream">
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
          onChange={on.onChange}
          onCommodityChange={on.onCommodityChange}
          onParsed={on.onParsed}
          demo={typing}
        />
        <div className="lg:sticky lg:top-4">
          <Panel id="live-calc" title={`🧮 ${t.liveCalc}`} hint={t.liveCalcHint}>
            {verdict ? <MarketTable t={t} verdict={verdict} distances={distances} freshness={freshness} /> : <p className="text-sage">{notReady}</p>}
          </Panel>
        </div>
      </div>
      <ActionBar>
        <button type="button" className={PRIMARY_BUTTON} disabled={!verdict} onClick={on.onShowResult}>
          {t.showResult}
        </button>
      </ActionBar>
    </>
  );
}
