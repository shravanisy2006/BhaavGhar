import { normalizeDigits } from "./sanitize";

/** Every number written in a piece of text ("₹2,11,696" → 211696, "31.1" → 31.1). */
export function extractNumbers(text: string): number[] {
  const matches = normalizeDigits(text).match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  return matches.map((m) => Number(m.replace(/,/g, ""))).filter((n) => Number.isFinite(n));
}

/** The set of numbers that appear anywhere in a (nested) facts object. */
export function collectAllowedNumbers(value: unknown, into: Set<number> = new Set()): Set<number> {
  if (typeof value === "number" && Number.isFinite(value)) into.add(value);
  else if (typeof value === "string") for (const n of extractNumbers(value)) into.add(n);
  else if (Array.isArray(value)) for (const v of value) collectAllowedNumbers(v, into);
  else if (value && typeof value === "object") for (const v of Object.values(value)) collectAllowedNumbers(v, into);
  return into;
}

/**
 * The anti-hallucination check for AI-written explanations: every number in the
 * text must already exist in the facts the engine computed. Returns the
 * offending numbers (empty when the text is grounded).
 */
export function ungroundedNumbers(text: string, allowed: ReadonlySet<number>): number[] {
  return extractNumbers(text).filter((n) => !allowed.has(n));
}
