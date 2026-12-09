import type { MarketQuote, QualityGrade } from "@/schemas/domain";

/**
 * Where a lot of each grade is likely to sell within the day's price band,
 * as a fraction of the way from the minimum to the modal price.
 * Modal prices usually reflect FAQ (Fair Average Quality) produce, so FAQ
 * gets the modal price and lower grades sit closer to the minimum.
 * These are transparent, editable assumptions, not market facts.
 */
export const GRADE_POSITION: Readonly<Record<QualityGrade, number>> = {
  FAQ: 1,
  AVERAGE: 0.6,
  BELOW_AVERAGE: 0.25,
};

/** Expected ₹/qtl for a lot of the given grade at this mandi. */
export function gradeAdjustedPrice(
  quote: Pick<MarketQuote, "minPrice" | "modalPrice">,
  grade: QualityGrade,
): number {
  const position = GRADE_POSITION[grade];
  return quote.minPrice + position * (quote.modalPrice - quote.minPrice);
}
