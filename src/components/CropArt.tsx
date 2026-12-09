import type { ReactNode } from "react";
import type { Commodity } from "@/schemas/domain";

/**
 * Original, hand-drawn crop illustrations (no photos, no third-party art).
 * Decorative: the crop name is always shown as text next to the picture.
 */
const ART: Readonly<Record<Commodity, ReactNode>> = {
  soybean: (
    <>
      <path d="M14 46c6-14 18-26 34-30" stroke="#4a6352" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M44 14c8 4 10 14 4 20-3-6-8-10-15-11 2-4 6-8 11-9z" fill="#5f8f4e" />
      <g transform="rotate(-35 30 40)">
        <rect x="12" y="32" width="36" height="16" rx="8" fill="#a9b86a" />
        <circle cx="21" cy="40" r="5" fill="#d9cf8c" />
        <circle cx="30" cy="40" r="5" fill="#d9cf8c" />
        <circle cx="39" cy="40" r="5" fill="#d9cf8c" />
      </g>
    </>
  ),
  tur: (
    <>
      <path d="M32 8v20" stroke="#4a6352" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 18c-8-6-16-4-18 2 6 2 12 2 18-2zM32 14c8-6 16-4 18 2-6 2-12 2-18-2z" fill="#5f8f4e" />
      <g transform="rotate(-20 24 40)">
        <path d="M10 40c0-6 26-10 28-4 1 4-26 10-28 4z" fill="#8a6b2f" />
      </g>
      <circle cx="28" cy="48" r="6" fill="#e2a72e" />
      <circle cx="40" cy="44" r="6" fill="#d08f1c" />
      <circle cx="38" cy="55" r="6" fill="#e9b949" />
      <circle cx="26" cy="58" r="5" fill="#d08f1c" />
    </>
  ),
  cotton: (
    <>
      <path d="M32 58V40" stroke="#6b4a2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 52c-10-2-16 2-18 8 8 0 14-2 18-8z" fill="#5f8f4e" />
      <path d="M20 36l12 8 12-8-4 10H24z" fill="#8a5a2b" />
      <circle cx="24" cy="26" r="10" fill="#fffdf6" stroke="#e5dec9" strokeWidth="1.5" />
      <circle cx="40" cy="26" r="10" fill="#fffdf6" stroke="#e5dec9" strokeWidth="1.5" />
      <circle cx="32" cy="16" r="10" fill="#ffffff" stroke="#e5dec9" strokeWidth="1.5" />
      <circle cx="32" cy="30" r="9" fill="#ffffff" stroke="#e5dec9" strokeWidth="1.5" />
    </>
  ),
  onion: (
    <>
      <path d="M32 6c-2 6-2 12 0 16M28 8c0 6 2 10 4 14M36 8c0 6-2 10-4 14" stroke="#5f8f4e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M32 20c14 6 20 16 16 26-4 9-28 9-32 0-4-10 2-20 16-26z" fill="#b5477a" />
      <path d="M32 22c6 6 8 16 6 26M32 22c-6 6-8 16-6 26" stroke="#e48bb0" strokeWidth="2" fill="none" />
      <path d="M26 54l-2 5M32 55v5M38 54l2 5" stroke="#b9a27a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  chana: (
    <>
      <path d="M44 10c-6 2-10 8-10 14 6-2 10-8 10-14zM22 12c4 4 6 10 4 14-4-2-6-8-4-14z" fill="#5f8f4e" />
      {[
        [22, 40],
        [36, 36],
        [46, 46],
        [30, 52],
        [18, 54],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="8" fill="#d9b77a" />
          <path d={`M${(x ?? 0) + 3} ${(y ?? 0) - 7}l4-3`} stroke="#b08a4b" strokeWidth="2" strokeLinecap="round" />
          <circle cx={(x ?? 0) - 2} cy={(y ?? 0) - 2} r="2.5" fill="#ecd3a3" />
        </g>
      ))}
    </>
  ),
};

export function CropArt({ commodity, className = "size-14" }: { commodity: Commodity; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {ART[commodity]}
    </svg>
  );
}
