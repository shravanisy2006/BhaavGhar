"use client";

import { useEffect, useRef } from "react";

/**
 * A faint, original line-and-silhouette scene of farmers harvesting a field,
 * fixed behind the page at ~9% visual weight and faded into the cream canvas.
 * It drifts very slowly, shifts slightly with scroll (parallax) and when the
 * scenario changes. All motion is skipped under prefers-reduced-motion.
 * Purely decorative: aria-hidden and never intercepts pointer events.
 */

const FOREST = "#1e5631";
const SAGE = "#4a6352";
const TERRACOTTA = "#c85a17";

function Plant({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - h} stroke={FOREST} strokeWidth={h * 0.06} strokeLinecap="round" />
      <ellipse cx={x - h * 0.22} cy={y - h * 0.45} rx={h * 0.24} ry={h * 0.09} fill={FOREST} transform={`rotate(-30 ${x - h * 0.22} ${y - h * 0.45})`} />
      <ellipse cx={x + h * 0.22} cy={y - h * 0.62} rx={h * 0.24} ry={h * 0.09} fill={FOREST} transform={`rotate(30 ${x + h * 0.22} ${y - h * 0.62})`} />
      <circle cx={x} cy={y - h} r={h * 0.11} fill={SAGE} />
    </g>
  );
}

/** A farmer bending to pick, facing right (mirror with flip). */
function Picker({ x, y, s, flip = false }: { x: number; y: number; s: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={FOREST} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M0 0 L-10 62 M0 0 L12 62" strokeWidth={9} />
      <path d="M0 0 Q18 -26 42 -36" strokeWidth={15} />
      <path d="M38 -34 Q52 -12 64 8" strokeWidth={7} />
      <circle cx={57} cy={-46} r={11} fill={FOREST} stroke="none" />
      <path d="M36 -50 L78 -50 L57 -72 Z" fill={SAGE} stroke="none" />
      <path d="M-14 -4 Q-30 10 -26 34 L4 34 Q6 12 -14 -4 Z" fill={SAGE} stroke="none" opacity={0.9} />
    </g>
  );
}

/** A farmer standing with a basket of produce on the head. */
function Carrier({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={FOREST} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M0 0 L-9 64 M0 0 L9 64" strokeWidth={9} />
      <path d="M0 0 L0 -56" strokeWidth={15} />
      <path d="M0 -48 L-16 -86 M0 -48 L16 -86" strokeWidth={7} />
      <circle cx={0} cy={-70} r={11} fill={FOREST} stroke="none" />
      <path d="M-30 -86 L30 -86 L22 -106 L-22 -106 Z" fill={SAGE} stroke="none" />
      <circle cx={-10} cy={-110} r={7} fill={TERRACOTTA} stroke="none" />
      <circle cx={4} cy={-112} r={7} fill={TERRACOTTA} stroke="none" />
      <circle cx={16} cy={-108} r={6} fill={TERRACOTTA} stroke="none" />
    </g>
  );
}

const ROWS = [
  { y: 600, h: 22, step: 46, sway: false },
  { y: 660, h: 30, step: 58, sway: true },
  { y: 740, h: 40, step: 74, sway: false },
  { y: 840, h: 54, step: 96, sway: true },
  { y: 960, h: 70, step: 124, sway: false },
] as const;

export function HarvestBackdrop({ sceneIndex = 0, strong = false }: { sceneIndex?: number; strong?: boolean }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--parallax-y", `${Math.min(window.scrollY, 2400) * -0.05}px`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        ref={layer}
        className="absolute inset-x-[-4%] bottom-0 h-[78vh] transition-transform duration-[1400ms] ease-out motion-reduce:transition-none"
        style={{
          transform: `translate3d(${(sceneIndex % 5) * -0.8}%, var(--parallax-y, 0px), 0)`,
          maskImage: "radial-gradient(ellipse 75% 80% at 50% 85%, #000 35%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 80% at 50% 85%, #000 35%, transparent 80%)",
        }}
      >
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" className={`harvest-drift h-full w-full transition-opacity duration-700 ${strong ? "opacity-[0.17]" : "opacity-[0.09]"}`}>
          <circle cx={1270} cy={250} r={92} fill={TERRACOTTA} opacity={0.55} />
          <path d="M0 560 Q220 470 460 520 T940 500 T1380 470 T1600 500 L1600 1000 L0 1000 Z" fill={SAGE} opacity={0.35} />
          <path d="M0 610 Q300 560 640 590 T1240 570 T1600 590 L1600 1000 L0 1000 Z" fill={SAGE} opacity={0.4} />
          {ROWS.map((row) => (
            <g key={row.y} className={row.sway ? "crop-sway" : undefined}>
              {Array.from({ length: Math.ceil(1700 / row.step) }, (_, i) => (
                <Plant key={i} x={i * row.step + (row.y % 2 ? row.step / 2 : 0) - 40} y={row.y} h={row.h} />
              ))}
            </g>
          ))}
          <Picker x={420} y={700} s={1} />
          <Picker x={1010} y={780} s={1.25} flip />
          <Carrier x={1300} y={690} s={0.95} />
          <Picker x={160} y={860} s={1.5} />
        </svg>
      </div>
      <div className="absolute inset-x-0 top-0 h-[45vh] bg-gradient-to-b from-cream via-cream/85 to-transparent" />
    </div>
  );
}
