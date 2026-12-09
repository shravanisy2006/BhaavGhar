import { classifyFreshness } from "@/data/freshness";
import { LOCAL_OPTION_ID, type FlipPoint, type Verdict } from "@/engine/types";
import { formatDate, formatNumber, formatRupees } from "@/lib/format";
import type { Commodity, Language } from "@/schemas/domain";
import { collectAllowedNumbers } from "./numberGuard";

export const COMMODITY_NAMES: Readonly<Record<Language, Readonly<Record<Commodity, string>>>> = {
  en: { soybean: "soybean", tur: "tur (pigeon pea)", cotton: "cotton", onion: "onion", chana: "chana (gram)" },
  hi: { soybean: "सोयाबीन", tur: "अरहर (तूर)", cotton: "कपास", onion: "प्याज", chana: "चना" },
  mr: { soybean: "सोयाबीन", tur: "तूर", cotton: "कापूस", onion: "कांदा", chana: "हरभरा" },
};

export const LOCAL_BUYER_NAMES: Readonly<Record<Language, string>> = {
  en: "the local buyer",
  hi: "स्थानीय व्यापारी",
  mr: "स्थानिक व्यापारी",
};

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
  // The unnamed single "local offer" gets a localized name; buyers the farmer named keep their own (validated) names.
  const name = (r: { optionId: string; label: string; kind: string }) =>
    r.kind === "local" && r.optionId === LOCAL_OPTION_ID ? LOCAL_BUYER_NAMES[language] : r.label;
  const { winner, runnerUp, localOfferCheck } = verdict;
  const trap = verdict.traps[0];

  // The oldest reference date among the quotes the verdict compares.
  const quotes = [winner, runnerUp].flatMap((r) => (r?.quote ? [r.quote] : []));
  const allQuotes = quotes.length ? quotes : verdict.ranked.flatMap((r) => (r.quote ? [r.quote] : []));
  const oldest = allQuotes.map((q) => q.asOfDate).sort()[0];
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
          name: trap.label,
          headlineAdvantagePerQtl: formatRupees(trap.headlineAdvantagePerQtl),
          shortfallTotal: formatRupees(trap.netShortfallTotal),
        }
      : undefined,
    localOffer: localOfferCheck
      ? {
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
      isIllustrative: allQuotes.some((q) => q.sourceKind === "snapshot"),
    },
  };

  return { facts, allowedNumbers: collectAllowedNumbers(facts) };
}
