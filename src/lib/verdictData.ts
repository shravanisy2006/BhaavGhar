import type { OptionResult, Trap, Verdict } from "@/engine/types";
import type { MarketQuote } from "@/schemas/domain";

/**
 * Readers over a verdict that several screens and the explanation share.
 * Each rule lives here once, so the top bar, summary, hero, demo captions and
 * AI facts can never disagree about which trap or which date they mean.
 */

/** The advertised-price trap worth warning about: a mandi with a higher headline price that pays less. */
export function headlineTrap(verdict: Pick<Verdict, "traps">): Trap | undefined {
  return verdict.traps.find((t) => t.kind === "mandi");
}

type VerdictView = Pick<Verdict, "winner" | "runnerUp" | "traps" | "ranked">;

/**
 * The mandi options behind the answer: the winner, the runner-up and the
 * headline trap, in ranking order. If none of those is a mandi (two buyers on
 * top), every mandi in the ranking stands in, so a date is still shown.
 */
export function comparedMandis(verdict: VerdictView): OptionResult[] {
  const ids = new Set([verdict.winner.optionId, verdict.runnerUp?.optionId, headlineTrap(verdict)?.optionId]);
  const mandis = verdict.ranked.filter((r) => r.quote !== undefined);
  const compared = mandis.filter((r) => ids.has(r.optionId));
  return compared.length > 0 ? compared : mandis;
}

/** The reference quotes of the compared mandis. */
export function comparedQuotes(verdict: VerdictView): MarketQuote[] {
  return comparedMandis(verdict).flatMap((r) => (r.quote ? [r.quote] : []));
}

/** The oldest of the compared quotes: the date the whole answer is "as of". Ties keep ranking order. */
export function referenceQuote(verdict: VerdictView): MarketQuote | undefined {
  return comparedQuotes(verdict).reduce<MarketQuote | undefined>(
    (oldest, q) => (oldest === undefined || q.asOfDate < oldest.asOfDate ? q : oldest),
    undefined,
  );
}
