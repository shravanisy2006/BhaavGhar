/**
 * Every tunable threshold in BhaavGhar, in one place.
 *
 * Business logic, schemas, API routes and the UI read these values; tests read
 * them too instead of repeating the numbers. Change a value here and every
 * layer follows. Nothing in this file imports from the rest of the app.
 */

/** Hard limits on cost assumptions: [min, max]. The schema enforces them and the flip solver searches inside them. */
export const COST_LIMITS = {
  vehicleRatePerKm: [0, 500],
  tripFixedCost: [0, 50_000],
  vehicleCapacityQtl: [1, 500],
  hamaliPerQtl: [0, 1_000],
  commissionPct: [0, 15],
  mandiCessPct: [0, 10],
  transitShrinkagePct: [0, 20],
} as const satisfies Record<string, readonly [number, number]>;

export const LIMITS = {
  /** Largest lot or shared-truck load, quintals. */
  maxQuantityQtl: 10_000,
  /** Largest price or offer, ₹/qtl. */
  maxPricePerQtl: 1_000_000,
  /** Farm-gate buyer offers a farmer can compare at once (UI and API alike). */
  maxBuyerOffers: 3,
  maxBuyerNameLength: 40,
  /** Busy mandis that can be marked at once. */
  maxBusyMandis: 10,
  maxWaitingChargePerVehicle: 10_000,
  /** Longest farmer sentence accepted, characters (after cleanup). */
  maxUserTextLength: 300,
  /** Largest API request body, bytes. */
  maxBodyBytes: 8 * 1024,
} as const;

export const ENGINE = {
  /** Take-home amounts closer than this (₹) are a tie; ties go to the nearer option. */
  tieToleranceRupees: 1e-6,
  /** Samples per cost range when looking for a flip point, before bisection. */
  flipSamples: 64,
  flipBisectIterations: 80,
  /** Largest lot size scanned for lot-size flip points, quintals. Keeps slider updates instant. */
  flipScanMaxQtl: 2_000,
  /**
   * Where each grade sells within the day's band, as a fraction from min (0) to modal (1).
   * Modal prices usually reflect FAQ produce. Transparent assumptions, not market facts.
   */
  gradePosition: { FAQ: 1, AVERAGE: 0.6, BELOW_AVERAGE: 0.25 },
  /**
   * Smaller vehicles, priced relative to the truck sliders so one slider moves them all.
   * Typical Maharashtra figures for a tempo / pickup and a mini truck.
   */
  smallVehicles: [
    { type: "tempo", capacityQtl: 15, rateFactor: 0.45, fixedFactor: 0.5 },
    { type: "miniTruck", capacityQtl: 40, rateFactor: 0.65, fixedFactor: 0.75 },
  ],
  /** Driver waiting / detention charge per vehicle at a busy mandi, ₹. */
  defaultWaitingChargePerVehicle: 800,
} as const;

export const FRESHNESS = {
  /** Up to this many days old is FRESH (today's or yesterday's arrivals). */
  freshMaxDays: 1,
  /** Up to this many days old is AGING; anything older is STALE. */
  agingMaxDays: 2,
} as const;

export const API = {
  rateLimitWindowMs: 60_000,
  /** Requests per client per window, by route. */
  rateLimits: { parse: 20, decide: 30, market: 60 },
  /** Distinct clients tracked before the in-memory limiter resets. */
  rateLimitMaxClients: 10_000,
} as const;

/** Guesses the rule parser may make on its own. */
export const PARSER = {
  /** A lone number up to this many quintals, with no unit, is read as the lot size. */
  maxBareQuantityQtl: 2_000,
} as const;

export const TIMEOUTS = {
  geminiMs: 8_000,
  liveMarketMs: 4_000,
} as const;

export const GEMINI = {
  maxOutputTokens: 1_024,
} as const;

/** Rows requested per call from the data.gov.in Agmarknet feed. */
export const LIVE_MARKET_PAGE_SIZE = 1_000;

export const EXPLANATION = {
  /** Most points in a written explanation (template or Gemini). */
  maxPoints: 4,
  maxHeadlineLength: 220,
  maxPointLength: 320,
  maxCautionLength: 400,
} as const;

export const UI = {
  /** Shared-truck pool shown when the farmer first switches pooling on, quintals. */
  defaultPoolQtl: 100,
  quickQuantities: [10, 25, 50, 100],
  /** A slider is "near" its flip point within this fraction of its range. */
  flipNearFraction: 0.08,
  /** Slider ranges: realistic for Maharashtra, always inside COST_LIMITS. */
  sliders: {
    vehicleRatePerKm: { min: 10, max: 100, step: 1 },
    hamaliPerQtl: { min: 0, max: 80, step: 1 },
    commissionCessPct: { min: 0, max: 10, step: 0.25 },
    tripFixedCost: { min: 0, max: 5_000, step: 100 },
    vehicleCapacityQtl: { min: 20, max: 250, step: 5 },
    transitShrinkagePct: { min: 0, max: 8, step: 0.25 },
    waitingChargePerVehicle: { min: 0, max: 3_000, step: 100 },
  },
} as const;

/** Pacing of the self-playing live demo, milliseconds. */
export const DEMO = {
  beforeTyping: 1_200,
  perCharacter: 45,
  afterTyping: 700,
  beforeScroll: 400,
  showFill: 4_500,
  showResult: 6_500,
  beforeSlider: 1_500,
  afterScroll: 1_000,
  perSliderStep: 230,
  showFlip: 5_000,
  beforeMessageScroll: 600,
  showMessage: 6_500,
  /** If no truck-hire flip point exists, slide this many ₹/km below the start. */
  fallbackSliderDrop: 8,
  /** The slider stops this many ₹/km past the flip point. */
  sliderOvershoot: 2,
} as const;
