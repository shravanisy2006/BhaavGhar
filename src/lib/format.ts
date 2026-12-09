import type { Language } from "@/schemas/domain";

const LOCALE: Readonly<Record<Language, string>> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };

/**
 * ₹ with Indian digit grouping (₹2,11,696). Always Western digits, so the same
 * figure reads identically in every language and can be checked mechanically.
 */
export function formatRupees(value: number, fractionDigits = 0): string {
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Math.abs(value));
  return `${value < 0 ? "−" : ""}₹${formatted}`;
}

export function formatNumber(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** "8 Dec 2026" / "8 दिस॰ 2026", always with Western digits. */
export function formatDate(isoDate: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALE[language], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
    numberingSystem: "latn",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
