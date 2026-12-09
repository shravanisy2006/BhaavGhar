"use client";

import { useEffect, useRef } from "react";

/**
 * Counts smoothly from the previous value to the new one, writing straight to
 * the DOM (no re-renders). Server render and reduced-motion users get the
 * final formatted value immediately.
 */
export function AnimatedNumber({
  value,
  format,
  durationMs = 650,
  className,
}: {
  value: number;
  format: (n: number) => string;
  durationMs?: number;
  className?: string;
}) {
  const span = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const formatRef = useRef(format);

  useEffect(() => {
    formatRef.current = format;
  }, [format]);

  useEffect(() => {
    const el = span.current;
    if (!el) return;
    const from = shown.current;
    const to = value;
    if (from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = to;
      el.textContent = formatRef.current(to);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - p) ** 3;
      shown.current = from + (to - from) * eased;
      el.textContent = formatRef.current(shown.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs]);

  return (
    <span ref={span} className={className}>
      {format(value)}
    </span>
  );
}
