"use client";

import { useState } from "react";
import { whatsappShareUrl } from "@/lib/shareText";
import type { UiText } from "./i18n";
import { Card } from "./ui";

export function ShareCard({ t, text }: { t: UiText; text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card title={`📲 ${t.share}`}>
      <pre className="max-h-72 overflow-auto rounded-2xl border border-line bg-[#eef6ea] p-3 font-sans text-sm leading-relaxed whitespace-pre-wrap">{text}</pre>
      <div className="mt-3 flex gap-2">
        <a
          href={whatsappShareUrl(text)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#1f8f4e] px-4 text-lg font-bold text-white"
        >
          {t.whatsapp}
        </a>
        <button
          type="button"
          onClick={() => void copy()}
          className="min-h-12 flex-1 rounded-xl border border-line px-4 text-lg font-semibold hover:border-sage"
          aria-live="polite"
        >
          {copied ? `✓ ${t.copied}` : t.copy}
        </button>
      </div>
    </Card>
  );
}
