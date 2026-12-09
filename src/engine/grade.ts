import { ENGINE } from "@/config";
import type { MarketQuote, QualityGrade } from "@/schemas/domain";

/** Where each grade sells within the day's min–modal band (see ENGINE.gradePosition). */
export const GRADE_POSITION: Readonly<Record<QualityGrade, number>> = ENGINE.gradePosition;

/** Expected ₹/qtl for a lot of the given grade at this mandi. */
export function gradeAdjustedPrice(
  quote: Pick<MarketQuote, "minPrice" | "modalPrice">,
  grade: QualityGrade,
): number {
  const position = GRADE_POSITION[grade];
  return quote.minPrice + position * (quote.modalPrice - quote.minPrice);
}
