import type { Explanation } from "@/ai/templates";

export interface ShareContext {
  readonly title: string;
}

/**
 * Plain-text summary for WhatsApp: works in any chat app, survives forwarding,
 * and always carries the date stamp and the estimate disclaimer (the caution line).
 */
export function buildShareText(explanation: Explanation, { title }: ShareContext): string {
  return [
    `*${title}*`,
    "",
    `✅ ${explanation.headline}`,
    ...explanation.points.map((p) => `• ${p}`),
    "",
    `ℹ️ ${explanation.caution}`,
    "",
    "— BhaavGhar (MandiSetu)",
  ].join("\n");
}

export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
