import type { Commodity, QualityGrade } from "@/schemas/domain";

/**
 * One-tap demo scenarios for the top bar. Each is plain input data: the
 * verdict is always computed live by the engine, never stored here.
 */
export interface Scenario {
  readonly id: "headline-trap" | "local-offer" | "shared-truck" | "far-wins" | "moist-onion";
  readonly emoji: string;
  readonly commodity: Commodity;
  readonly quantityQtl: number;
  readonly originId: string;
  readonly grade: QualityGrade;
  readonly localOfferPerQtl?: number;
  readonly sharedTruckPoolQtl?: number;
}

export const SCENARIOS: readonly Scenario[] = [
  { id: "headline-trap", emoji: "⚠️", commodity: "soybean", quantityQtl: 50, originId: "ausa", grade: "FAQ" },
  {
    id: "local-offer",
    emoji: "🤝",
    commodity: "soybean",
    quantityQtl: 50,
    originId: "ausa",
    grade: "FAQ",
    localOfferPerQtl: 4150,
  },
  {
    id: "shared-truck",
    emoji: "🚚",
    commodity: "soybean",
    quantityQtl: 50,
    originId: "ausa",
    grade: "FAQ",
    sharedTruckPoolQtl: 100,
  },
  { id: "far-wins", emoji: "🛣️", commodity: "tur", quantityQtl: 50, originId: "ausa", grade: "FAQ" },
  { id: "moist-onion", emoji: "🧅", commodity: "onion", quantityQtl: 30, originId: "niphad", grade: "AVERAGE" },
];

export const DEFAULT_SCENARIO = SCENARIOS[0] as Scenario;
