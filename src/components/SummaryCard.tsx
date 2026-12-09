"use client";

import { useState } from "react";
import type { ExplanationResult } from "@/ai/explainer";
import type { Explanation } from "@/ai/templates";
import type { FreshnessInfo } from "@/data/freshness";
import type { Verdict } from "@/engine/types";
import { formatDate, formatRupees } from "@/lib/format";
import { buildShareText, whatsappShareUrl } from "@/lib/shareText";
import type { Language } from "@/schemas/domain";
import type { UiText } from "./i18n";
import { optionName } from "./labels";

export type AiState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; result: ExplanationResult }
  | { status: "error" };

interface Props {
  t: UiText;
  language: Language;
  verdict: Verdict;
  template: Explanation;
  shareTitle: string;
  freshness: Readonly<Record<string, FreshnessInfo>>;
  marketOrigin: "snapshot" | "live" | "mixed";
  ai: AiState;
  aiAvailable: boolean;
  onRewrite: () => void;
}

const FRESH_STYLE = {
  FRESH: "border-forest/30 bg-forest-soft text-forest",
  AGING: "border-terracotta/40 bg-terracotta-soft text-terracotta-ink",
  STALE: "border-terracotta bg-terracotta-soft text-terracotta-ink",
} as const;

/**
 * Reference market data (what the mandis reported) kept visibly apart from the
 * estimated net (what BhaavGhar calculated), followed by the shareable message.
 */
export function SummaryCard({ t, language, verdict, template, shareTitle, freshness, marketOrigin, ai, aiAvailable, onRewrite }: Props) {
  const [copied, setCopied] = useState(false);
  const message = ai.status === "done" ? ai.result.explanation : template;
  const text = buildShareText(message, { title: shareTitle });

  // The reference prices behind the comparison: the winner, the runner-up and any trap.
  const ids = new Set([verdict.winner.optionId, verdict.runnerUp?.optionId, verdict.traps[0]?.optionId]);
  const compared = verdict.ranked.filter((r) => ids.has(r.optionId) && r.quote);
  const oldest = [...compared].sort((a, b) => (a.quote?.asOfDate ?? "").localeCompare(b.quote?.asOfDate ?? ""))[0]?.quote;
  const fresh = oldest ? freshness[oldest.mandiId] : undefined;

  const aiNote =
    ai.status === "done"
      ? ai.result.method === "gemini"
        ? t.byAi
        : ai.result.rejectedReason === "UNGROUNDED_NUMBERS"
          ? t.aiRejected
          : t.aiFailed
      : ai.status === "error"
        ? t.aiFailed
        : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="summary" className="scroll-mt-4 rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-display text-xl font-bold">{t.summaryTitle}</h2>

      <div className="mt-3 rounded-2xl border border-line p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-wide text-sage uppercase">📊 {t.referenceData}</p>
          {oldest && fresh ? (
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${FRESH_STYLE[fresh.level]}`}>
              {fresh.level === "STALE" ? "⚠️ " : ""}
              {t.freshness[fresh.level]} · {t.asOf} {formatDate(oldest.asOfDate, language)} ({t.daysOld(fresh.ageDays)})
            </span>
          ) : null}
        </div>
        <ul className="mt-2 flex flex-col gap-1 text-sm tabular-nums">
          {compared.map((r) => (
            <li key={r.optionId} className="flex justify-between gap-2">
              <span>{optionName(r, t)}</span>
              <span>
                {formatRupees(r.quote?.minPrice ?? 0)}–{formatRupees(r.quote?.maxPrice ?? 0)} · <strong>{formatRupees(r.headlinePerQtl)}</strong>
                {t.perQtl}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-sage">{marketOrigin === "snapshot" ? t.sourceDemo : t.sourceLive}</p>
      </div>

      <p className="mt-4 text-xs font-bold tracking-wide text-sage uppercase">🧮 {t.estimatedNet}</p>
      <div className="mt-2 rounded-2xl rounded-tl-sm border border-line bg-[#eef6ea] p-3 text-[15px] leading-relaxed">
        <p className="font-semibold">✅ {message.headline}</p>
        <ul className="mt-1.5 flex flex-col gap-1">
          {message.points.map((p) => (
            <li key={p}>• {p}</li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-sage">ℹ️ {message.caution}</p>
      </div>
      {aiNote ? <p className="mt-2 text-xs text-sage">{aiNote}</p> : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={whatsappShareUrl(text)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#1f8f4e] px-4 font-bold text-white"
        >
          {t.whatsapp}
        </a>
        <button type="button" onClick={() => void copy()} aria-live="polite" className="min-h-12 rounded-xl border border-line px-5 font-semibold hover:border-sage">
          {copied ? `✓ ${t.copied}` : t.copy}
        </button>
        {aiAvailable ? (
          <button
            type="button"
            onClick={onRewrite}
            disabled={ai.status === "loading" || ai.status === "done"}
            className="min-h-12 rounded-xl border border-forest bg-forest-soft px-4 font-semibold text-forest disabled:opacity-50"
          >
            ✨ {ai.status === "loading" ? t.rewriting : t.rewriteAi}
          </button>
        ) : null}
      </div>
    </section>
  );
}
