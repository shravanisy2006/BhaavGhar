import type { ReactNode } from "react";

/** Text inputs and selects; callers add the text size. */
export const FIELD =
  "min-h-12 w-full rounded-xl border border-line bg-cream/60 px-3 outline-none transition-colors focus-visible:border-forest focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-forest/25 aria-[invalid=true]:border-terracotta aria-[invalid=true]:bg-terracotta-soft";

export const PRIMARY_BUTTON = "min-h-13 flex-1 rounded-xl bg-forest px-5 text-lg font-bold text-cream transition-opacity disabled:opacity-40";
export const SECONDARY_BUTTON = "min-h-13 rounded-xl border border-line px-4 font-semibold hover:border-sage";

export function Panel({ title, hint, children, className = "", id }: { title?: string; hint?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 rounded-3xl border border-line bg-card p-5 shadow-sm ${className}`}>
      {title ? <h2 className={`font-display text-xl font-bold ${hint ? "" : "mb-3"}`}>{title}</h2> : null}
      {hint ? <p className="mt-1 mb-3 text-sm text-sage">{hint}</p> : null}
      {children}
    </section>
  );
}

/** Bottom action bar. Sticky (follows the scroll) unless it would cover content the farmer needs. */
export function ActionBar({ children, sticky = true }: { children: ReactNode; sticky?: boolean }) {
  return (
    <div className={`${sticky ? "sticky bottom-3 z-10" : ""} mt-2 flex gap-2 rounded-2xl border border-line bg-card/95 p-2 shadow-[0_10px_30px_-12px_rgba(26,34,24,0.45)] backdrop-blur`}>
      {children}
    </div>
  );
}
