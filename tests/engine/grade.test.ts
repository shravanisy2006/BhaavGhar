import { describe, expect, it } from "vitest";
import { gradeAdjustedPrice } from "@/engine";

const band = { minPrice: 4000, modalPrice: 4400 };

describe("gradeAdjustedPrice", () => {
  it("gives FAQ produce the modal price", () => {
    expect(gradeAdjustedPrice(band, "FAQ")).toBe(4400);
  });

  it("places AVERAGE 60% and BELOW_AVERAGE 25% of the way from min to modal", () => {
    expect(gradeAdjustedPrice(band, "AVERAGE")).toBe(4240);
    expect(gradeAdjustedPrice(band, "BELOW_AVERAGE")).toBe(4100);
  });

  it("never prices a lower grade above a higher one", () => {
    const faq = gradeAdjustedPrice(band, "FAQ");
    const avg = gradeAdjustedPrice(band, "AVERAGE");
    const low = gradeAdjustedPrice(band, "BELOW_AVERAGE");
    expect(faq).toBeGreaterThanOrEqual(avg);
    expect(avg).toBeGreaterThanOrEqual(low);
    expect(low).toBeGreaterThanOrEqual(band.minPrice);
  });
});
