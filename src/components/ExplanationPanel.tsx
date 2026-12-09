import type { ExplanationResult } from "@/ai/explainer";
import type { Explanation } from "@/ai/templates";
import type { UiText } from "./i18n";
import { Card } from "./ui";

export type AiState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; result: ExplanationResult }
  | { status: "error" };

interface Props {
  t: UiText;
  template: Explanation;
  ai: AiState;
  aiAvailable: boolean;
  onExplain: () => void;
}

export function ExplanationPanel({ t, template, ai, aiAvailable, onExplain }: Props) {
  const shown = ai.status === "done" ? ai.result.explanation : template;
  const note =
    ai.status === "done"
      ? ai.result.method === "gemini"
        ? t.byAi
        : ai.result.rejectedReason === "UNGROUNDED_NUMBERS"
          ? t.aiRejected
          : t.aiFailed
      : ai.status === "error"
        ? t.aiFailed
        : t.byTemplate;

  return (
    <Card title={`💬 ${t.explanation}`}>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed">
        {shown.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="mt-3 rounded-2xl border border-line bg-parchment p-3 text-sm">ℹ️ {shown.caution}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {aiAvailable ? (
          <button
            type="button"
            onClick={onExplain}
            disabled={ai.status === "loading" || ai.status === "done"}
            className="min-h-11 rounded-xl border border-forest bg-forest-soft px-4 font-semibold text-forest transition-opacity disabled:opacity-50"
          >
            ✨ {ai.status === "loading" ? t.explaining : t.explainAi}
          </button>
        ) : null}
        <p className="text-xs text-sage">{aiAvailable ? note : `${t.byTemplate} ${t.aiOff}`}</p>
      </div>
    </Card>
  );
}
