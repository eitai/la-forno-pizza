/**
 * Hand-crafted top-down pizza, fully procedural SVG.
 * Placeholder structured for later replacement by AI-generated imagery (M2+):
 * swap this component's internals while keeping the same wrapper/props.
 */

/* Charred blisters hugging the crust rim (cx, cy, rx, ry, rotation, opacity) */
const CHAR_SPOTS: [number, number, number, number, number, number][] = [
  [582, 366, 24, 12, 100, 0.55],
  [521, 501, 18, 10, 132, 0.45],
  [374, 576, 26, 13, 168, 0.6],
  [251, 579, 16, 9, 195, 0.4],
  [95, 460, 22, 12, 238, 0.55],
  [53, 358, 15, 8, 262, 0.45],
  [81, 208, 25, 13, 295, 0.6],
  [178, 93, 17, 10, 328, 0.45],
  [284, 61, 21, 11, 352, 0.55],
  [454, 88, 15, 8, 30, 0.4],
  [562, 212, 23, 12, 66, 0.5],
];

/* Golden blisters on the crust (cx, cy, rx, ry) */
const CRUST_BLISTERS: [number, number, number, number][] = [
  [545, 300, 14, 9],
  [430, 540, 15, 10],
  [155, 520, 13, 8],
  [70, 290, 14, 9],
  [200, 120, 13, 9],
  [420, 105, 14, 8],
];

/* Browned bubbling spots on the cheese (cx, cy, rx, ry) */
const CHEESE_BROWNING: [number, number, number, number][] = [
  [230, 330, 16, 11],
  [355, 182, 13, 9],
  [428, 298, 15, 10],
  [300, 242, 11, 8],
  [262, 428, 14, 9],
  [408, 438, 12, 8],
  [345, 332, 10, 7],
  [187, 272, 12, 8],
  /* browning concentrates near the cheese edge */
  [320, 128, 18, 10],
  [478, 400, 15, 9],
  [160, 390, 14, 9],
  [200, 190, 13, 8],
  [440, 180, 14, 9],
  [330, 508, 16, 9],
];

/* Melted lighter cheese pools (cx, cy, rx, ry) */
const CHEESE_POOLS: [number, number, number, number][] = [
  [252, 252, 62, 42],
  [400, 372, 70, 46],
  [302, 402, 50, 34],
  [392, 220, 44, 30],
  [210, 350, 38, 28],
];

/* Pepperoni slices (cx, cy, rotation) */
const PEPPERONI: [number, number, number][] = [
  [320, 178, 12],
  [433, 243, 74],
  [207, 231, 148],
  [176, 362, 216],
  [257, 416, 284],
  [398, 421, 40],
  [330, 308, 110],
  [462, 352, 176],
];

/* Fat specks inside each pepperoni (local offsets: x, y, r) */
const PEP_SPECKS: [number, number, number][] = [
  [-10, -8, 3],
  [9, -12, 2.2],
  [12, 8, 2.8],
  [-4, 13, 2.4],
  [-15, 4, 1.8],
  [2, -2, 2],
];

/* Basil leaves (x, y, rotation, scale) */
const BASIL: [number, number, number, number][] = [
  [368, 232, 28, 1.15],
  [256, 296, -44, 1],
  [306, 418, 84, 1.25],
  [414, 332, -12, 0.95],
  [240, 190, 130, 1.05],
  [388, 458, -70, 1.1],
  [452, 272, 60, 0.9],
];

/* Oregano flecks (cx, cy, r) */
const FLECKS: [number, number, number][] = [
  [285, 210, 2],
  [352, 262, 1.6],
  [225, 265, 2.2],
  [388, 300, 1.7],
  [280, 352, 2],
  [340, 388, 1.6],
  [235, 388, 1.8],
  [430, 380, 2.1],
  [368, 348, 1.5],
  [300, 300, 1.7],
  [420, 205, 1.9],
  [200, 315, 1.6],
];

export default function PizzaSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 640"
      className={className}
      role="img"
      aria-label="פיצה חמה מהתנור עם רוטב עגבניות, מוצרלה, פפרוני ועלי בזיליקום"
    >
      <defs>
        {/* --- gradients --- */}
        <radialGradient id="crust-grad" cx="50%" cy="47%" r="55%">
          <stop offset="0%" stopColor="#f2bc6e" />
          <stop offset="52%" stopColor="#e2a458" />
          <stop offset="78%" stopColor="#ce8640" />
          <stop offset="91%" stopColor="#ac6226" />
          <stop offset="100%" stopColor="#8c4718" />
        </radialGradient>

        <radialGradient id="sauce-grad" cx="48%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#d44e35" />
          <stop offset="55%" stopColor="#be3a26" />
          <stop offset="100%" stopColor="#93251a" />
        </radialGradient>

        <radialGradient id="cheese-grad" cx="47%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#f9db8b" />
          <stop offset="42%" stopColor="#f0c463" />
          <stop offset="76%" stopColor="#e5ad47" />
          <stop offset="100%" stopColor="#d09330" />
        </radialGradient>

        <radialGradient id="pep-grad" cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#ce4e38" />
          <stop offset="55%" stopColor="#b33224" />
          <stop offset="100%" stopColor="#831f13" />
        </radialGradient>

        <linearGradient id="basil-grad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#5ca452" />
          <stop offset="100%" stopColor="#2c6128" />
        </linearGradient>

        <radialGradient id="sheen-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* --- organic irregular edges via turbulence displacement --- */}
        <filter id="edge-crust" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" />
        </filter>

        <filter id="edge-sauce" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02"
            numOctaves="3"
            seed="3"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" />
        </filter>

        <filter id="edge-cheese" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.016"
            numOctaves="3"
            seed="11"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="32" />
        </filter>

        {/* --- blurs & shadows --- */}
        <filter id="blur-sm" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="blur-md" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="blur-lg" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="topping-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="2"
            dy="4"
            stdDeviation="3"
            floodColor="#3a1104"
            floodOpacity="0.45"
          />
        </filter>

        {/* --- basil leaf shape (reused per leaf) --- */}
        <g id="basil-leaf">
          <path
            d="M0 -17 C 9 -13, 12 -2, 7 9 C 4.5 14.5, 0 18, 0 18 C 0 18, -4.5 14.5, -7 9 C -12 -2, -9 -13, 0 -17 Z"
            fill="url(#basil-grad)"
            stroke="#234d20"
            strokeWidth="0.8"
          />
          <path
            d="M0 -13 C 1.5 -6, 1.5 5, 0 14"
            fill="none"
            stroke="#a8cd8a"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M0 -5 C 3 -4, 5 -2, 6.2 1"
            fill="none"
            stroke="#a8cd8a"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M0 2 C -3 3, -5 5, -6 8"
            fill="none"
            stroke="#a8cd8a"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      </defs>

      {/* Drop shadow on the "stone" */}
      <ellipse
        cx="320"
        cy="348"
        rx="288"
        ry="268"
        fill="#000000"
        opacity="0.55"
        filter="url(#blur-lg)"
      />

      {/* Crust — irregular charred edge */}
      <circle
        cx="320"
        cy="320"
        r="288"
        fill="url(#crust-grad)"
        filter="url(#edge-crust)"
      />

      {/* Char spots around the rim */}
      <g filter="url(#blur-sm)">
        {CHAR_SPOTS.map(([cx, cy, rx, ry, rot, o], i) => (
          <ellipse
            key={`char-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={i % 3 === 0 ? "#33180a" : "#4a2410"}
            opacity={o}
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}
      </g>

      {/* Golden blisters on the crust */}
      <g filter="url(#blur-sm)">
        {CRUST_BLISTERS.map(([cx, cy, rx, ry], i) => (
          <ellipse
            key={`blister-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="#f6cd85"
            opacity="0.4"
          />
        ))}
      </g>

      {/* Darker baked outer edge of the crust */}
      <circle
        cx="320"
        cy="320"
        r="282"
        fill="none"
        stroke="#7a3f12"
        strokeWidth="14"
        opacity="0.4"
        filter="url(#blur-md)"
      />

      {/* Raised inner lip of the crust catches the light */}
      <circle
        cx="320"
        cy="320"
        r="252"
        fill="none"
        stroke="#f3c078"
        strokeWidth="10"
        opacity="0.35"
        filter="url(#blur-md)"
      />

      {/* Depth where crust meets sauce */}
      <circle
        cx="320"
        cy="320"
        r="238"
        fill="none"
        stroke="#6e3c12"
        strokeWidth="14"
        opacity="0.5"
        filter="url(#blur-md)"
      />

      {/* Sauce */}
      <circle
        cx="320"
        cy="320"
        r="232"
        fill="url(#sauce-grad)"
        filter="url(#edge-sauce)"
      />

      {/* Melted cheese — wavy, blobby edge lets the sauce peek through */}
      <circle
        cx="320"
        cy="320"
        r="214"
        fill="url(#cheese-grad)"
        filter="url(#edge-cheese)"
      />

      {/* Lighter melted pools */}
      <g filter="url(#blur-md)">
        {CHEESE_POOLS.map(([cx, cy, rx, ry], i) => (
          <ellipse
            key={`pool-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="#fbe4a4"
            opacity="0.55"
          />
        ))}
      </g>

      {/* Oven-browned cheese bubbles */}
      <g filter="url(#blur-sm)">
        {CHEESE_BROWNING.map(([cx, cy, rx, ry], i) => (
          <ellipse
            key={`brown-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="#b5761f"
            opacity="0.7"
          />
        ))}
      </g>

      {/* Pepperoni */}
      <g filter="url(#topping-shadow)">
        {PEPPERONI.map(([cx, cy, rot], i) => (
          <g key={`pep-${i}`} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <circle
              r="33"
              fill="url(#pep-grad)"
              stroke="#6e1b10"
              strokeWidth="2.5"
            />
            {/* cupped, slightly crisped rim */}
            <circle
              r="27"
              fill="none"
              stroke="#e06a4a"
              strokeWidth="3"
              opacity="0.4"
            />
            <path
              d="M 8 24 A 26 26 0 0 0 25 9"
              fill="none"
              stroke="#4a120b"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* grease sheen */}
            <ellipse
              cx="-10"
              cy="-12"
              rx="12"
              ry="7"
              fill="#ffffff"
              opacity="0.18"
              transform="rotate(-30)"
            />
            {/* fat specks */}
            {PEP_SPECKS.map(([x, y, r], j) => (
              <circle
                key={`speck-${j}`}
                cx={x}
                cy={y}
                r={r}
                fill="#e89c82"
                opacity="0.75"
              />
            ))}
          </g>
        ))}
      </g>

      {/* Basil leaves */}
      <g filter="url(#topping-shadow)">
        {BASIL.map(([x, y, rot, s], i) => (
          <use
            key={`basil-${i}`}
            href="#basil-leaf"
            transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
          />
        ))}
      </g>

      {/* Oregano flecks */}
      <g>
        {FLECKS.map(([cx, cy, r], i) => (
          <circle
            key={`fleck-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="#2e4a22"
            opacity="0.85"
          />
        ))}
      </g>

      {/* Glossy sheen from the oven light */}
      <ellipse
        cx="252"
        cy="232"
        rx="165"
        ry="120"
        fill="url(#sheen-grad)"
        transform="rotate(-22 252 232)"
      />
    </svg>
  );
}
