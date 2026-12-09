/**
 * An original, hand-built SVG scene: a farmer walks along a cotton row, stops,
 * bends to pick a boll and drops it into the basket at his hip, then walks on.
 * The field scrolls past (he "moves ahead") in a seamless 7-second loop.
 * Pure CSS animation (see globals.css: .fs-*); a still pose under reduced motion.
 * Decorative: aria-hidden, the page text says everything that matters.
 */

const SKIN = "#8a5a3c";
const SKIN_DARK = "#6e4630";
const KURTA = "#f3ead7";
const KURTA_LINE = "#c9b48c";
const DHOTI = "#fffaf0";
const TURBAN = "#c85a17";
const BASKET = "#8a5a2b";
const LEAF = "#4f7d43";
const STEM = "#6b4a2b";
const SOIL = "#d9c7a2";

/** One field tile (120 px wide), repeated so the scroll loops without a seam. */
function FieldTile({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* furrow */}
      <path d="M0 262h120" stroke="#c4ad83" strokeWidth="2" />
      {/* cotton plants: front row */}
      {[18, 78].map((px) => (
        <g key={px} transform={`translate(${px} 262) scale(1.7)`}>
          <path d="M0 0v-34M0-18l-10-8M0-24l9-7" stroke={STEM} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="-12" cy="-26" rx="7" ry="3.5" fill={LEAF} transform="rotate(-25 -12 -26)" />
          <ellipse cx="11" cy="-33" rx="7" ry="3.5" fill={LEAF} transform="rotate(25 11 -33)" />
          <circle cx="0" cy="-38" r="5.5" fill="#fff" stroke="#e5dec9" />
          <circle cx="-10" cy="-28" r="4.5" fill="#fff" stroke="#e5dec9" />
          <circle cx="9" cy="-35" r="4" fill="#fff" stroke="#e5dec9" />
        </g>
      ))}
      {/* back row, smaller and fainter for depth */}
      {[48, 108].map((px) => (
        <g key={px} transform={`translate(${px} 232) scale(1.35)`} opacity="0.75">
          <path d="M0 0v-22M0-12l-7-5M0-16l6-5" stroke={STEM} strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="0" cy="-25" r="4" fill="#fff" stroke="#e5dec9" />
          <circle cx="-7" cy="-17" r="3" fill="#fff" stroke="#e5dec9" />
          <ellipse cx="7" cy="-20" rx="5" ry="2.5" fill={LEAF} />
        </g>
      ))}
    </g>
  );
}

export function FarmerScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={className} aria-hidden="true" role="presentation">
      <defs>
        <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf6e6" />
          <stop offset="1" stopColor="#f4ead2" />
        </linearGradient>
        <clipPath id="fs-clip">
          <rect width="480" height="320" rx="28" />
        </clipPath>
      </defs>

      <g clipPath="url(#fs-clip)">
        <rect width="480" height="320" fill="url(#fs-sky)" />
        <circle cx="390" cy="78" r="34" fill="#f1b45b" opacity="0.55" className="fs-sun" />
        <path d="M0 200 Q90 160 190 182 T380 170 T480 180 V320 H0Z" fill="#c9d3b0" opacity="0.7" />
        <path d="M0 214 Q120 190 250 206 T480 200 V320 H0Z" fill="#b9c69c" opacity="0.6" />
        <rect y="232" width="480" height="88" fill={SOIL} />

        {/* The field scrolls left one tile per loop while he walks */}
        <g className="fs-field">
          {[0, 120, 240, 360, 480, 600].map((x) => (
            <FieldTile key={x} x={x} />
          ))}
        </g>

        {/* Farmer. Hip at (200, 214); the whole figure is drawn facing right. */}
        <g className="fs-farmer">
          {/* shadow */}
          <ellipse cx="204" cy="290" rx="30" ry="5" fill="#000" opacity="0.08" />

          {/* back leg */}
          <g className="fs-leg-back" style={{ transformOrigin: "200px 214px" }}>
            <path d="M193 212 L189 268 Q188 276 196 278 L206 274 L204 212Z" fill={DHOTI} stroke={KURTA_LINE} strokeWidth="1.2" />
            <path d="M190 270 L189 286 L202 288 L200 272Z" fill={SKIN_DARK} />
            <path d="M186 286 h20 v4 h-20z" fill="#5c3b26" />
          </g>

          {/* basket on the back hip (moves with the body) */}
          {/* torso, head and arms bend forward together around the hip */}
          <g className="fs-body" style={{ transformOrigin: "200px 214px" }}>
            {/* basket hanging from the shoulder strap */}
            <path d="M188 150 Q170 180 172 206" stroke={BASKET} strokeWidth="3" fill="none" />
            <path d="M158 200 h34 l-5 26 h-24z" fill={BASKET} />
            <path d="M160 206 h30 M162 214 h26" stroke="#6b4422" strokeWidth="1.5" />
            <circle cx="166" cy="199" r="5" fill="#fff" stroke="#e5dec9" />
            <circle cx="176" cy="197" r="5.5" fill="#fff" stroke="#e5dec9" />
            <circle cx="186" cy="199" r="5" fill="#fff" stroke="#e5dec9" />

            {/* kurta */}
            <path d="M186 148 Q200 140 214 148 L218 216 Q200 222 184 216Z" fill={KURTA} stroke={KURTA_LINE} strokeWidth="1.5" />
            <path d="M200 150 v18" stroke={KURTA_LINE} strokeWidth="1.2" />
            {/* gamcha over the shoulder */}
            <path d="M190 148 L210 176" stroke="#4a8c6a" strokeWidth="5" strokeLinecap="round" />

            {/* back arm, holding the strap */}
            <path d="M190 154 Q182 176 184 194" stroke={SKIN} strokeWidth="7" strokeLinecap="round" fill="none" />

            {/* head */}
            <path d="M198 140 h8 v8 h-8z" fill={SKIN} />
            <circle cx="203" cy="128" r="12" fill={SKIN} />
            <path d="M206 134 q6 1 8 -2" stroke="#2b1d0e" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="208" cy="125" r="1.4" fill="#2b1d0e" />
            {/* pagdi (turban) */}
            <path d="M189 124 Q190 108 204 108 Q218 108 217 122 Q204 116 189 124Z" fill={TURBAN} />
            <path d="M190 122 Q203 114 216 120" stroke="#9e4210" strokeWidth="2" fill="none" />
            <path d="M189 124 q-8 4 -6 14" stroke={TURBAN} strokeWidth="4" strokeLinecap="round" fill="none" />

            {/* front arm: swings while walking, reaches down to pick */}
            <g className="fs-arm" style={{ transformOrigin: "209px 154px" }}>
              <path d="M209 154 Q216 176 214 196" stroke={SKIN} strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="214" cy="199" r="4.5" fill={SKIN} />
            </g>
          </g>

          {/* front leg (drawn last, in front) */}
          <g className="fs-leg-front" style={{ transformOrigin: "200px 214px" }}>
            <path d="M196 212 L198 268 Q199 276 207 277 L216 273 L210 212Z" fill={DHOTI} stroke={KURTA_LINE} strokeWidth="1.2" />
            <path d="M199 270 L199 286 L212 288 L210 272Z" fill={SKIN} />
            <path d="M196 286 h20 v4 h-20z" fill="#5c3b26" />
          </g>

          {/* the boll he picks: appears at the hand on the ground, then flies to the basket */}
          <circle className="fs-boll" cx="250" cy="222" r="5.5" fill="#fff" stroke="#e5dec9" />
        </g>
      </g>
    </svg>
  );
}
