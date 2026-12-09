import { z } from "zod";
import { COST_LIMITS, ENGINE, LIMITS } from "@/config";

/**
 * Domain contracts shared by every layer (engine, data, ai, UI).
 * All external input (forms, API bodies, Gemini output, live market feeds)
 * must pass through one of these schemas before it is used.
 *
 * Money is always ₹ per quintal (₹/qtl) unless a field says otherwise.
 */

// ---------- Enumerations ----------

export const COMMODITIES = ["soybean", "tur", "cotton", "onion", "chana"] as const;
export const CommoditySchema = z.enum(COMMODITIES);
export type Commodity = z.infer<typeof CommoditySchema>;

/** FAQ = Fair Average Quality, the grade mandi modal prices usually reflect. */
export const QUALITY_GRADES = ["FAQ", "AVERAGE", "BELOW_AVERAGE"] as const;
export const QualityGradeSchema = z.enum(QUALITY_GRADES);
export type QualityGrade = z.infer<typeof QualityGradeSchema>;

export const FRESHNESS_LEVELS = ["FRESH", "AGING", "STALE"] as const;
export const FreshnessSchema = z.enum(FRESHNESS_LEVELS);
export type Freshness = z.infer<typeof FreshnessSchema>;

export const LANGUAGES = ["en", "hi", "mr"] as const;
export const LanguageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof LanguageSchema>;

/** Where a market quote came from. "snapshot" data is illustrative demo data. */
export const SOURCE_KINDS = ["snapshot", "live"] as const;
export const SourceKindSchema = z.enum(SOURCE_KINDS);
export type SourceKind = z.infer<typeof SourceKindSchema>;

// ---------- Shared primitives ----------

const Rupees = z.number().finite().nonnegative();
/** A lot or load size in quintals. */
const Quintals = z.number().finite().positive().max(LIMITS.maxQuantityQtl);
/** A price or offer in ₹ per quintal. */
const PricePerQtl = z.number().finite().positive().max(LIMITS.maxPricePerQtl);
const within = ([min, max]: readonly [number, number]) => z.number().finite().min(min).max(max);
const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be a lowercase slug, e.g. latur-apmc")
  .max(64);

// ---------- Market data ----------

/** One reference price quote for one commodity at one mandi on one date. */
export const MarketQuoteSchema = z
  .object({
    source: z.string().min(1).max(200),
    sourceKind: SourceKindSchema,
    mandiId: Slug,
    mandiName: z.string().min(1).max(120),
    district: z.string().min(1).max(80),
    commodity: CommoditySchema,
    gradeBasis: z.string().min(1).max(80),
    unit: z.literal("INR_PER_QUINTAL"),
    minPrice: Rupees,
    modalPrice: Rupees,
    maxPrice: Rupees,
    asOfDate: z.iso.date(),
  })
  .strict()
  .refine((q) => q.minPrice <= q.modalPrice && q.modalPrice <= q.maxPrice, {
    message: "prices must satisfy min ≤ modal ≤ max",
    path: ["modalPrice"],
  });
export type MarketQuote = z.infer<typeof MarketQuoteSchema>;

// ---------- Cost assumptions (all user-editable via sliders) ----------

/**
 * Transport is modelled as hiring a vehicle for a trip:
 *   trip cost = tripFixedCost + vehicleRatePerKm × distanceKm
 * That cost is shared across every quintal on the vehicle, which is exactly
 * why pooling a shared truck lowers each farmer's per-quintal freight.
 */
export const CostAssumptionsSchema = z
  .object({
    vehicleRatePerKm: within(COST_LIMITS.vehicleRatePerKm),
    tripFixedCost: within(COST_LIMITS.tripFixedCost),
    vehicleCapacityQtl: within(COST_LIMITS.vehicleCapacityQtl),
    hamaliPerQtl: within(COST_LIMITS.hamaliPerQtl),
    commissionPct: within(COST_LIMITS.commissionPct),
    mandiCessPct: within(COST_LIMITS.mandiCessPct),
    transitShrinkagePct: within(COST_LIMITS.transitShrinkagePct),
  })
  .strict();
export type CostAssumptions = z.infer<typeof CostAssumptionsSchema>;

// ---------- Buyer offers ----------

export const PAYMENT_TERMS = ["today", "later"] as const;
export const PaymentTermSchema = z.enum(PAYMENT_TERMS);
export type PaymentTerm = z.infer<typeof PaymentTermSchema>;

/**
 * A buyer's name as the farmer typed it. Letters (any script), digits, spaces and
 * . ' & - only: it is shown in the UI and can reach the AI explainer, so nothing
 * that could carry markup or instructions gets through.
 */
export const BuyerNameSchema = z
  .string()
  .trim()
  .max(LIMITS.maxBuyerNameLength)
  .regex(/^[\p{L}\p{M}\p{N} .'&-]*$/u, "letters, numbers and spaces only");

/** A farm-gate offer from a trader, adatiya, FPO or ginner. */
export const BuyerOfferSchema = z
  .object({
    name: BuyerNameSchema.default(""),
    offerPerQtl: PricePerQtl,
    /** What the buyer still cuts per quintal (hamali, weighing, bags). */
    deductionPerQtl: z.number().finite().min(0).max(LIMITS.maxPricePerQtl).default(0),
    /** When the farmer gets paid, as the buyer said. A label only: it does not change the maths. */
    payment: PaymentTermSchema.default("today"),
  })
  .strict()
  .refine((b) => b.deductionPerQtl < b.offerPerQtl, { message: "deductions must be less than the offer", path: ["deductionPerQtl"] });
export type BuyerOffer = z.infer<typeof BuyerOfferSchema>;
export type BuyerOfferRaw = z.input<typeof BuyerOfferSchema>;

/** Driver waiting / detention charge per vehicle when a mandi has an overnight queue. */
export const DEFAULT_WAITING_CHARGE_PER_VEHICLE = ENGINE.defaultWaitingChargePerVehicle;

// ---------- Decision request ----------

export const DecisionInputSchema = z
  .object({
    commodity: CommoditySchema,
    quantityQtl: Quintals,
    originId: Slug,
    qualityGrade: QualityGradeSchema,
    /** True unless the grade came from a lab/assaying report. Shown as a flag in the UI. */
    gradeIsEstimated: z.boolean().default(true),
    /** Optional farm-gate offer from an adatiya / local trader, ₹/qtl. */
    localBuyerOfferPerQtl: PricePerQtl.optional(),
    /** Optional total pooled lot (including this farmer's own quantity) for a shared truck. */
    sharedTruckPoolQtl: Quintals.optional(),
    costs: CostAssumptionsSchema,
    /** Several farm-gate offers to compare against the mandis. */
    buyerOffers: z.array(BuyerOfferSchema).max(LIMITS.maxBuyerOffers).optional(),
    /** Pick the cheapest tempo / mini-truck / truck mix for the load instead of always one truck size. */
    fitVehicle: z.boolean().default(false),
    /** Mandis the farmer expects an overnight queue at. */
    busyMandiIds: z.array(Slug).max(LIMITS.maxBusyMandis).optional(),
    waitingChargePerVehicle: z.number().finite().min(0).max(LIMITS.maxWaitingChargePerVehicle).optional(),
  })
  .strict()
  .refine((d) => d.sharedTruckPoolQtl === undefined || d.sharedTruckPoolQtl >= d.quantityQtl, {
    message: "the pooled lot must include your own quantity",
    path: ["sharedTruckPoolQtl"],
  });
export type DecisionInput = z.infer<typeof DecisionInputSchema>;
/** Decision input before defaults are applied (what callers and API bodies send). */
export type DecisionInputRaw = z.input<typeof DecisionInputSchema>;

// ---------- Gemini intent parsing output ----------

/**
 * What Gemini is allowed to return when parsing a farmer's sentence.
 * Every field is optional: missing fields are asked for in the UI,
 * and every parsed field is shown as a chip for the farmer to confirm.
 * Gemini never returns prices it computed, only values the user said.
 */
export const ParsedIntentSchema = z
  .object({
    commodity: CommoditySchema.optional(),
    quantityQtl: Quintals.optional(),
    originText: z.string().trim().min(1).max(80).optional(),
    qualityGrade: QualityGradeSchema.optional(),
    localBuyerOfferPerQtl: PricePerQtl.optional(),
    sharedTruckPoolQtl: Quintals.optional(),
    detectedLanguage: LanguageSchema.optional(),
  })
  .strict();
export type ParsedIntent = z.infer<typeof ParsedIntentSchema>;
