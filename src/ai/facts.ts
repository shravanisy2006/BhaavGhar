import { classifyFreshness } from "@/data/freshness";
import type { FlipPoint, Verdict } from "@/engine/types";
import { COMMODITY_NAMES, optionDisplayName, UI_TEXT } from "@/i18n";
import { comparedQuotes, headlineTrap, referenceQuote } from "@/lib/verdictData";
import { formatDate, formatNumber, formatRupees } from "@/lib/format";
import type { Language } from "@/schemas/domain";
import { collectAllowedNumbers } from "./numberGuard";

/**
 * Everything an explanation may say, already computed by the engine and
 * already formatted. Templates and Gemini both write only from this object,
 * and every number in an AI explanation is checked against it.
 */
export interface VerdictFacts {
  readonly language: Language;
  readonly commodity: string;
  readonly quantityQtl: string;
  readonly winner: { readonly name: string; readonly isLocalOffer: boolean; readonly netPerQtl: string; readonly total: string };
  readonly runnerUp?: { readonly name: string; readonly netPerQtl: string; readonly marginTotal: string };
  readonly trap?: { readonly name: string; readonly headlineAdvantagePerQtl: string; readonly shortfallTotal: string };
  readonly localOffer?: {
    readonly buyerName: string;
    readonly offerPerQtl: string;
    readonly isBetter: boolean;
    readonly breakEvenPerQtl: string;
    readonly mandiName: string;
    readonly differenceTotal: string;
  };
  readonly freightFlip?: {
    readonly runnerUpWinsWhen: "below" | "above";
    readonly ratePerKm: string;
    readonly runnerUpFreightPerQtl?: string;
  };
  readonly lotSizeFlipQtl?: string;
  readonly gradeIsEstimated: boolean;
  readonly data: {
    readonly asOfDate: string;
    readonly ageDays: number;
    readonly isStale: boolean;
    readonly isIllustrative: boolean;
  };
}

export interface FactsBundle {
  readonly facts: VerdictFacts;
  readonly allowedNumbers: ReadonlySet<number>;
}

const findFlip = (flips: readonly FlipPoint[], p: FlipPoint["parameter"], side?: FlipPoint["runnerUpWinsWhen"]) =>
  flips.find((f) => f.parameter === p && (side === undefined || f.runnerUpWinsWhen === side));

export function buildVerdictFacts(verdict: Verdict, language: Language, now: Date): FactsBundle {
  // Same names as on screen; buyer names were validated by the schema.
  const name = (r: Parameters<typeof optionDisplayName>[0]) => optionDisplayName(r, UI_TEXT[language]);
  const { winner, runnerUp, localOfferCheck } = verdict;
  const trap = headlineTrap(verdict);
  const buyerName = (id: string) => {
    const option = verdict.ranked.find((r) => r.optionId === id);
    return option ? name(option) : UI_TEXT[language].localBuyer;
  };

  const oldest = referenceQuote(verdict)?.asOfDate;
  const freshness = oldest ? classifyFreshness(oldest, now) : undefined;

  const freight = findFlip(verdict.flipPoints, "vehicleRatePerKm");
  const lot = findFlip(verdict.flipPoints, "quantityQtl", "above");

  const facts: VerdictFacts = {
    language,
    commodity: COMMODITY_NAMES[language][verdict.commodity],
    quantityQtl: formatNumber(verdict.quantityQtl, 1),
    winner: {
      name: name(winner),
      isLocalOffer: winner.kind === "local",
      netPerQtl: formatRupees(winner.netPerQtl),
      total: formatRupees(winner.totalTakeHome),
    },
    runnerUp:
      runnerUp && verdict.marginVsRunnerUp
        ? {
            name: name(runnerUp),
            netPerQtl: formatRupees(runnerUp.netPerQtl),
            marginTotal: formatRupees(verdict.marginVsRunnerUp.total),
          }
        : undefined,
    trap: trap
      ? {
          name: name(trap),
          headlineAdvantagePerQtl: formatRupees(trap.headlineAdvantagePerQtl),
          shortfallTotal: formatRupees(trap.netShortfallTotal),
        }
      : undefined,
    localOffer: localOfferCheck
      ? {
          buyerName: buyerName(localOfferCheck.buyerId),
          offerPerQtl: formatRupees(localOfferCheck.offerPerQtl),
          isBetter: localOfferCheck.isOfferBetter,
          breakEvenPerQtl: formatRupees(localOfferCheck.breakEvenOfferPerQtl),
          mandiName: localOfferCheck.bestMandiLabel,
          differenceTotal: formatRupees(Math.abs(localOfferCheck.differenceTotal)),
        }
      : undefined,
    freightFlip: freight
      ? {
          runnerUpWinsWhen: freight.runnerUpWinsWhen,
          ratePerKm: formatRupees(freight.thresholdValue, 1),
          runnerUpFreightPerQtl:
            freight.runnerUpFreightPerQtlAtThreshold === undefined
              ? undefined
              : formatRupees(freight.runnerUpFreightPerQtlAtThreshold),
        }
      : undefined,
    lotSizeFlipQtl: lot ? formatNumber(lot.thresholdValue) : undefined,
    gradeIsEstimated: verdict.gradeIsEstimated,
    data: {
      asOfDate: oldest ? formatDate(oldest, language) : "",
      ageDays: freshness?.ageDays ?? 0,
      isStale: freshness?.level === "STALE",
      isIllustrative: comparedQuotes(verdict).some((q) => q.sourceKind === "snapshot"),
    },
  };

  return { facts, allowedNumbers: collectAllowedNumbers(facts) };
}
