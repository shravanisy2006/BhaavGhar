import {
  DecisionInputSchema,
  MarketQuoteSchema,
  type DecisionInputRaw,
  type MarketQuote,
} from "@/schemas/domain";
import { computeFlipPoints } from "./flipPoint";
import { computeOption } from "./netRealization";
import type { ExclusionReason, LocalOfferCheck, MarketOption, OptionResult, Trap, Verdict } from "./types";

export class NoMarketOptionsError extends Error {
  constructor() {
    super("No selling option could be evaluated: no usable mandi quote and no local offer.");
    this.name = "NoMarketOptionsError";
  }
}

/** Take-home values closer than this (₹) are treated as a tie. */
const TIE_TOLERANCE = 1e-6;

interface Evaluated {
  readonly option: MarketOption;
  readonly result: OptionResult;
}

function distanceOf(option: MarketOption): number {
  return option.kind === "mandi" ? option.distanceKm : 0;
}

/** Highest take-home first; ties go to the nearer option, then alphabetically, so results are stable. */
function compareEvaluated(a: Evaluated, b: Evaluated): number {
  const diff = b.result.totalTakeHome - a.result.totalTakeHome;
  if (Math.abs(diff) > TIE_TOLERANCE) return diff;
  const byDistance = distanceOf(a.option) - distanceOf(b.option);
  if (byDistance !== 0) return byDistance;
  return a.result.optionId.localeCompare(b.result.optionId);
}

/**
 * Rank every selling option by estimated take-home and explain the result.
 * Pure and deterministic: the same inputs always give the same verdict.
 *
 * @param rawInput    farmer's request (validated here, so this is safe to call with untrusted data)
 * @param quotes      reference quotes; ones for other commodities are excluded
 * @param distancesKm road distance from the farmer's origin to each mandi, by mandiId
 */
export function decide(
  rawInput: DecisionInputRaw,
  quotes: readonly MarketQuote[],
  distancesKm: Readonly<Record<string, number>>,
): Verdict {
  const input = DecisionInputSchema.parse(rawInput);

  const options: MarketOption[] = [];
  const busy = new Set(input.busyMandiIds ?? []);
  const excluded: { mandiId: string; reason: ExclusionReason }[] = [];

  for (const raw of quotes) {
    const quote = MarketQuoteSchema.parse(raw);
    if (quote.commodity !== input.commodity) {
      excluded.push({ mandiId: quote.mandiId, reason: "COMMODITY_MISMATCH" });
      continue;
    }
    const distanceKm = distancesKm[quote.mandiId];
    if (distanceKm === undefined || !Number.isFinite(distanceKm) || distanceKm < 0) {
      excluded.push({ mandiId: quote.mandiId, reason: "NO_DISTANCE" });
      continue;
    }
    options.push({ kind: "mandi", quote, distanceKm, busy: busy.has(quote.mandiId) });
  }

  if (input.localBuyerOfferPerQtl !== undefined) {
    options.push({ kind: "local", offerPerQtl: input.localBuyerOfferPerQtl });
  }
  (input.buyerOffers ?? []).forEach((b, i) => {
    options.push({
      kind: "local",
      id: `buyer-${i + 1}`,
      label: b.name || `Buyer ${i + 1}`,
      offerPerQtl: b.offerPerQtl,
      deductionPerQtl: b.deductionPerQtl,
      payment: b.payment,
    });
  });

  const evaluated = options.map((option) => ({ option, result: computeOption(option, input) }));
  evaluated.sort(compareEvaluated);

  const [first, second] = evaluated;
  if (!first) throw new NoMarketOptionsError();

  const winner = first.result;
  const runnerUp = second?.result;
  const ranked = evaluated.map((e) => e.result);

  const traps: Trap[] = ranked
    .slice(1)
    .filter((r) => r.headlinePerQtl > winner.headlinePerQtl)
    .map((r) => ({
      optionId: r.optionId,
      label: r.label,
      headlinePerQtl: r.headlinePerQtl,
      headlineAdvantagePerQtl: r.headlinePerQtl - winner.headlinePerQtl,
      netShortfallPerQtl: winner.netPerQtl - r.netPerQtl,
      netShortfallTotal: winner.totalTakeHome - r.totalTakeHome,
    }));

  // Check the best farm-gate offer against the best mandi.
  let localOfferCheck: LocalOfferCheck | undefined;
  const bestMandi = ranked.find((r) => r.kind === "mandi");
  const bestBuyer = ranked.find((r) => r.kind === "local");
  if (bestBuyer && bestMandi) {
    const cuts = bestBuyer.deductionsPerQtl.buyerCuts;
    localOfferCheck = {
      buyerId: bestBuyer.optionId,
      buyerLabel: bestBuyer.label,
      offerPerQtl: bestBuyer.headlinePerQtl,
      deductionPerQtl: cuts,
      bestMandiId: bestMandi.optionId,
      bestMandiLabel: bestMandi.label,
      bestMandiNetPerQtl: bestMandi.netPerQtl,
      breakEvenOfferPerQtl: bestMandi.netPerQtl + cuts,
      isOfferBetter: bestBuyer.totalTakeHome > bestMandi.totalTakeHome + TIE_TOLERANCE,
      differenceTotal: bestBuyer.totalTakeHome - bestMandi.totalTakeHome,
    };
  }

  return {
    commodity: input.commodity,
    quantityQtl: input.quantityQtl,
    gradeIsEstimated: input.gradeIsEstimated,
    ranked,
    winner,
    runnerUp,
    marginVsRunnerUp: runnerUp
      ? { perQtl: winner.netPerQtl - runnerUp.netPerQtl, total: winner.totalTakeHome - runnerUp.totalTakeHome }
      : undefined,
    traps,
    localOfferCheck,
    flipPoints: second ? computeFlipPoints(input, first.option, second.option) : [],
    excluded,
  };
}
