import type { ReactNode } from "react";
import type { Freshness } from "@/schemas/domain";

export function Card({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-soil-900/10 bg-white p-4 shadow-sm sm:p-5 ${className}`}>
      {title ? <h2 className="mb-3 text-lg font-bold">{title}</h2> : null}
      {children}
    </section>
  );
}

const FRESHNESS_STYLE: Readonly<Record<Freshness, string>> = {
  FRESH: "bg-green-100 text-green-900 border-green-300",
  AGING: "bg-amber-100 text-amber-900 border-amber-300",
  STALE: "bg-red-100 text-red-900 border-red-400",
};

export function Badge({ tone = "neutral", children }: { tone?: Freshness | "neutral" | "demo"; children: ReactNode }) {
  const style =
    tone === "neutral"
      ? "bg-soil-50 text-soil-900 border-soil-900/20"
      : tone === "demo"
        ? "bg-sky-50 text-sky-900 border-sky-300"
        : FRESHNESS_STYLE[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {children}
    </span>
  );
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: boolean; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className={`text-sm font-semibold ${error ? "text-chilli-600" : ""}`}>
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-soil-900/70">{hint}</p> : null}
    </div>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border-2 border-soil-900/20 bg-white px-3 text-lg outline-none focus-visible:border-leaf-600 focus-visible:ring-2 focus-visible:ring-leaf-600/30 aria-[invalid=true]:border-chilli-600";

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-xl border-2 px-3.5 text-base font-semibold transition-colors ${
              active ? "border-leaf-700 bg-leaf-700 text-white" : "border-soil-900/20 bg-white hover:border-leaf-600"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
