import { describe, expect, it } from "vitest";
import { ageInDays, classifyFreshness, istDateString } from "@/data";

// 09 Dec 2026, 10:00 IST
const NOW = new Date("2026-12-09T04:30:00Z");

describe("classifyFreshness", () => {
  it.each([
    ["2026-12-09", "FRESH", 0],
    ["2026-12-08", "FRESH", 1],
    ["2026-12-07", "AGING", 2],
    ["2026-12-06", "STALE", 3],
    ["2026-11-01", "STALE", 38],
  ] as const)("%s is %s (%i days old)", (date, level, age) => {
    expect(classifyFreshness(date, NOW)).toEqual({ level, ageDays: age });
  });

  it("uses the Indian calendar day, not UTC", () => {
    // 20:00 UTC on 9 Dec is already 01:30 on 10 Dec in India.
    const lateUtc = new Date("2026-12-09T20:00:00Z");
    expect(istDateString(lateUtc)).toBe("2026-12-10");
    expect(ageInDays("2026-12-08", lateUtc)).toBe(2);
  });

  it("never reports a negative age for a future date", () => {
    expect(ageInDays("2026-12-12", NOW)).toBe(0);
  });

  it("rejects an unparseable date", () => {
    expect(() => ageInDays("not-a-date", NOW)).toThrow(RangeError);
  });
});
