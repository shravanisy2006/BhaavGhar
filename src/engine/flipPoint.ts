import type { CostAssumptions } from "@/schemas/domain";
import { computeOption, type PricingInput } from "./netRealization";
import type { FlipPoint, MarketOption } from "./types";

type ContinuousParameter = Exclude<keyof CostAssumptions, "vehicleCapacityQtl">;

/** Search ranges match the limits in CostAssumptionsSchema. */
export const CONTINUOUS_FLIP_RANGES: Readonly<Record<ContinuousParameter, readonly [number, number]>> = {
  vehicleRatePerKm: [0, 500],
  tripFixedCost: [0, 50_000],
  hamaliPerQtl: [0, 1_000],
  commissionPct: [0, 15],
  mandiCessPct: [0, 10],
  transitShrinkagePct: [0, 20],
};

/** Largest lot size (qtl) scanned for lot-size flip points. Keeps slider updates instant. */
export const FLIP_SCAN_MAX_QTL = 2_000;

/** Winner's take-home minus runner-up's take-home (positive = winner still ahead). */
function margin(input: PricingInput, winner: MarketOption, runnerUp: MarketOption): number {
  return computeOption(winner, input).totalTakeHome - computeOption(runnerUp, input).totalTakeHome;
}

function withCost(input: PricingInput, key: ContinuousParameter, value: number): PricingInput {
  return { ...input, costs: { ...input.costs, [key]: value } };
}

/**
 * Take-home is linear in every cost assumption (the number of vehicles depends
 * only on lot size), so the margin is a straight line in each one. Evaluating it
 * at both ends of the range gives the exact break-even value.
 */
function continuousFlip(
  input: PricingInput,
  winner: MarketOption,
  runnerUp: MarketOption,
  key: ContinuousParameter,
): FlipPoint | undefined {
  const [lo, hi] = CONTINUOUS_FLIP_RANGES[key];
  const atLo = margin(withCost(input, key, lo), winner, runnerUp);
  const atHi = margin(withCost(input, key, hi), winner, runnerUp);

  // The runner-up must strictly win somewhere in the range for a flip to exist.
  if (atLo >= 0 && atHi >= 0) return undefined;
  if (atLo === atHi) return undefined;

  const raw = lo - (atLo * (hi - lo)) / (atHi - atLo);
  const thresholdValue = Math.min(hi, Math.max(lo, raw));
  const flip: FlipPoint = {
    parameter: key,
    kind: "continuous",
    currentValue: input.costs[key],
    thresholdValue,
    runnerUpWinsWhen: atLo < 0 ? "below" : "above",
  };

  if (key === "vehicleRatePerKm" && runnerUp.kind === "mandi") {
    const atThreshold = computeOption(runnerUp, withCost(input, key, thresholdValue));
    return { ...flip, runnerUpFreightPerQtlAtThreshold: atThreshold.deductionsPerQtl.freight };
  }
  return flip;
}

/**
 * Lot size changes the number of vehicles (a step function), so it is scanned
 * in whole quintals. Returns the nearest flip above and below the current value.
 */
function discreteFlips(
  parameter: "quantityQtl" | "sharedTruckPoolQtl",
  currentValue: number,
  start: number,
  build: (value: number) => PricingInput,
  winner: MarketOption,
  runnerUp: MarketOption,
): FlipPoint[] {
  let below: number | undefined;
  let above: number | undefined;

  for (let v = start; v <= FLIP_SCAN_MAX_QTL; v += 1) {
    if (v === currentValue) continue;
    if (margin(build(v), winner, runnerUp) >= 0) continue;
    if (v < currentValue) below = v;
    else {
      above = v;
      break;
    }
  }

  const flips: FlipPoint[] = [];
  if (below !== undefined) {
    flips.push({ parameter, kind: "discrete", currentValue, thresholdValue: below, runnerUpWinsWhen: "below" });
  }
  if (above !== undefined) {
    flips.push({ parameter, kind: "discrete", currentValue, thresholdValue: above, runnerUpWinsWhen: "above" });
  }
  return flips;
}

/**
 * Every single-input change that would let the runner-up overtake the winner,
 * holding all other inputs fixed.
 */
export function computeFlipPoints(
  input: PricingInput,
  winner: MarketOption,
  runnerUp: MarketOption,
): FlipPoint[] {
  const flips: FlipPoint[] = [];

  for (const key of Object.keys(CONTINUOUS_FLIP_RANGES) as ContinuousParameter[]) {
    const flip = continuousFlip(input, winner, runnerUp, key);
    if (flip) flips.push(flip);
  }

  const pool = input.sharedTruckPoolQtl;
  flips.push(
    ...discreteFlips(
      "quantityQtl",
      input.quantityQtl,
      1,
      (q) => ({
        ...input,
        quantityQtl: q,
        sharedTruckPoolQtl: pool === undefined ? undefined : Math.max(pool, q),
      }),
      winner,
      runnerUp,
    ),
  );

  flips.push(
    ...discreteFlips(
      "sharedTruckPoolQtl",
      pool ?? input.quantityQtl,
      Math.ceil(input.quantityQtl),
      (p) => ({ ...input, sharedTruckPoolQtl: p }),
      winner,
      runnerUp,
    ),
  );

  return flips;
}
