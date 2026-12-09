import { COST_LIMITS, ENGINE } from "@/config";
import type { CostAssumptions } from "@/schemas/domain";
import { computeOption, type PricingInput } from "./netRealization";
import type { FlipPoint, MarketOption } from "./types";

type ContinuousParameter = Exclude<keyof CostAssumptions, "vehicleCapacityQtl">;

/** Flip points are searched across the same limits the schema enforces. */
export const CONTINUOUS_FLIP_RANGES: Readonly<Record<ContinuousParameter, readonly [number, number]>> = {
  vehicleRatePerKm: COST_LIMITS.vehicleRatePerKm,
  tripFixedCost: COST_LIMITS.tripFixedCost,
  hamaliPerQtl: COST_LIMITS.hamaliPerQtl,
  commissionPct: COST_LIMITS.commissionPct,
  mandiCessPct: COST_LIMITS.mandiCessPct,
  transitShrinkagePct: COST_LIMITS.transitShrinkagePct,
};

export const FLIP_SCAN_MAX_QTL = ENGINE.flipScanMaxQtl;

/** Winner's take-home minus runner-up's take-home (positive = winner still ahead). */
function margin(input: PricingInput, winner: MarketOption, runnerUp: MarketOption): number {
  return computeOption(winner, input).totalTakeHome - computeOption(runnerUp, input).totalTakeHome;
}

function withCost(input: PricingInput, key: ContinuousParameter, value: number): PricingInput {
  return { ...input, costs: { ...input.costs, [key]: value } };
}


/** Narrow a bracketing interval [a, b] (margin(a) ≥ 0 > margin(b) or the reverse) to the break-even point. */
function bisect(f: (x: number) => number, a: number, b: number): number {
  let lo = a;
  let hi = b;
  const loSign = f(lo) >= 0;
  for (let i = 0; i < ENGINE.flipBisectIterations; i += 1) {
    const mid = (lo + hi) / 2;
    if (f(mid) >= 0 === loSign) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * The break-even value of one cost assumption. Take-home is piecewise linear in
 * each one (straight lines, with a kink where a cheaper vehicle mix takes over),
 * so the margin is sampled across the range and the crossing nearest to the
 * current value is narrowed down by bisection. For straight-line cases this
 * gives the exact break-even value.
 */
function continuousFlip(
  input: PricingInput,
  winner: MarketOption,
  runnerUp: MarketOption,
  key: ContinuousParameter,
): FlipPoint | undefined {
  const [lo, hi] = CONTINUOUS_FLIP_RANGES[key];
  const current = input.costs[key];
  const f = (x: number) => margin(withCost(input, key, x), winner, runnerUp);

  const xs = [...Array.from({ length: ENGINE.flipSamples + 1 }, (_, i) => lo + ((hi - lo) * i) / ENGINE.flipSamples), current]
    .filter((x) => x >= lo && x <= hi)
    .sort((a, b) => a - b);
  const ms = xs.map(f);

  // Intervals where the runner-up starts strictly winning, on either side of the current value.
  let best: { threshold: number; side: "below" | "above" } | undefined;
  for (let i = 0; i < xs.length - 1; i += 1) {
    const [x0, x1, m0, m1] = [xs[i] as number, xs[i + 1] as number, ms[i] as number, ms[i + 1] as number];
    const side = x1 <= current ? "below" : x0 >= current ? "above" : undefined;
    if (!side) continue;
    const crosses = side === "below" ? m0 < 0 && m1 >= 0 : m0 >= 0 && m1 < 0;
    if (!crosses) continue;
    const threshold = bisect(f, x0, x1);
    if (!best || Math.abs(threshold - current) < Math.abs(best.threshold - current)) best = { threshold, side };
  }
  if (!best) return undefined;

  const flip: FlipPoint = {
    parameter: key,
    kind: "continuous",
    currentValue: current,
    thresholdValue: best.threshold,
    runnerUpWinsWhen: best.side,
  };

  if (key === "vehicleRatePerKm" && runnerUp.kind === "mandi") {
    const atThreshold = computeOption(runnerUp, withCost(input, key, best.threshold));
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
