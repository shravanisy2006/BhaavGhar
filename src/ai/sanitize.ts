/** Longest farmer message we accept (characters, after cleanup). */
export const MAX_USER_TEXT_LENGTH = 300;

const DEVANAGARI_DIGITS = "०१२३४५६७८९";

/** Convert Devanagari digits (५०) to Western digits (50). */
export function normalizeDigits(text: string): string {
  return text.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
}

/**
 * Clean untrusted user text before it goes anywhere near a prompt:
 * Unicode-normalize, drop control and zero-width characters, collapse
 * whitespace, and cap the length. Angle brackets are replaced so the text
 * cannot close the <farmer_message> tag it is wrapped in.
 */
export function sanitizeUserText(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F-\u009F​⁠﻿]/g, " ")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_USER_TEXT_LENGTH);
}
