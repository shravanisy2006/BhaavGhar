import type { ReactNode } from "react";

export function Card({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-card p-5 shadow-sm ${className}`}>
      {title ? <h2 className="font-display mb-3 text-xl font-bold">{title}</h2> : null}
      {children}
    </section>
  );
}
