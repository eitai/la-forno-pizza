/**
 * M3 — הפיצה הניתנת לבנייה של ה־Builder.
 *
 * SVG פרוצדורלי בסגנון PizzaSVG של ה־Hero (feTurbulence לקצוות אורגניים,
 * gradients חמים, בועות אפייה) — אבל "חשוף": בצק + רוטב + גבינה בלבד.
 * שכבת התוספות מוזרקת כ־children באותו מרחב קואורדינטות (viewBox 640).
 *
 * כל ה־ids ב־defs מקודמים ב־pb- כדי לא להתנגש עם Hero (ללא prefix)
 * ועם ScrubStory (ss-/ssb-/ssf-).
 */

/* כתמי חריכה סביב הקראסט (cx, cy, rx, ry, rotation, opacity) */
const CHAR_SPOTS: [number, number, number, number, number, number][] = [
  [568, 390, 22, 11, 105, 0.5],
  [478, 542, 20, 10, 148, 0.55],
  [312, 588, 24, 12, 178, 0.5],
  [166, 534, 17, 9, 222, 0.45],
  [66, 396, 23, 12, 258, 0.55],
  [58, 246, 16, 8, 288, 0.4],
  [142, 118, 24, 12, 318, 0.55],
  [300, 56, 18, 10, 355, 0.45],
  [452, 96, 21, 11, 38, 0.5],
  [556, 224, 16, 9, 72, 0.45],
];

/* בועות זהובות על הקראסט (cx, cy, rx, ry) */
const CRUST_BLISTERS: [number, number, number, number][] = [
  [520, 350, 14, 9],
  [400, 556, 15, 10],
  [190, 545, 13, 8],
  [72, 320, 14, 9],
  [172, 140, 13, 9],
  [446, 130, 14, 8],
];

/* כתמי הזהבה על הגבינה (cx, cy, rx, ry) */
const CHEESE_BROWNING: [number, number, number, number][] = [
  [246, 306, 15, 10],
  [372, 200, 13, 9],
  [416, 322, 14, 10],
  [292, 254, 11, 8],
  [270, 412, 14, 9],
  [396, 430, 12, 8],
  [335, 345, 10, 7],
  [198, 258, 12, 8],
  [330, 140, 17, 10],
  [468, 388, 14, 9],
  [172, 402, 14, 9],
  [214, 178, 13, 8],
  [452, 200, 13, 9],
  [318, 496, 15, 9],
];

/* שלוליות גבינה מותכת בהירות (cx, cy, rx, ry) */
const CHEESE_POOLS: [number, number, number, number][] = [
  [262, 262, 58, 40],
  [396, 380, 66, 44],
  [300, 408, 46, 32],
  [388, 232, 42, 28],
  [222, 356, 36, 26],
];

export default function BuildablePizzaSVG({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 640 640"
      className={className}
      role="img"
      aria-label="פיצה בבנייה — בצק, רוטב עגבניות וגבינה, מוכנה לתוספות שלך"
    >
      <defs>
        <radialGradient id="pb-crust-grad" cx="50%" cy="47%" r="55%">
          <stop offset="0%" stopColor="#f2bc6e" />
          <stop offset="52%" stopColor="#e2a458" />
          <stop offset="78%" stopColor="#ce8640" />
          <stop offset="91%" stopColor="#ac6226" />
          <stop offset="100%" stopColor="#8c4718" />
        </radialGradient>

        <radialGradient id="pb-sauce-grad" cx="48%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#d44e35" />
          <stop offset="55%" stopColor="#be3a26" />
          <stop offset="100%" stopColor="#93251a" />
        </radialGradient>

        <radialGradient id="pb-cheese-grad" cx="47%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#f9db8b" />
          <stop offset="42%" stopColor="#f0c463" />
          <stop offset="76%" stopColor="#e5ad47" />
          <stop offset="100%" stopColor="#d09330" />
        </radialGradient>

        <radialGradient id="pb-sheen-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.13" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* קצוות אורגניים — turbulence עם seeds שונים משל ה־Hero */}
        <filter id="pb-edge-crust" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" />
        </filter>

        <filter id="pb-edge-sauce" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="9" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" />
        </filter>

        <filter id="pb-edge-cheese" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="17" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="32" />
        </filter>

        <filter id="pb-blur-sm" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="pb-blur-md" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="pb-blur-lg" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        {/* margins רחבים במיוחד — התוספות מרחפות מעל הפיצה בזמן הנפילה */}
        <filter id="pb-topping-shadow" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#3a1104" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* צל על "האבן" */}
      <ellipse cx="320" cy="348" rx="288" ry="268" fill="#000000" opacity="0.55" filter="url(#pb-blur-lg)" />

      {/* קראסט */}
      <circle cx="320" cy="320" r="288" fill="url(#pb-crust-grad)" filter="url(#pb-edge-crust)" />

      <g filter="url(#pb-blur-sm)">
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

      <g filter="url(#pb-blur-sm)">
        {CRUST_BLISTERS.map(([cx, cy, rx, ry], i) => (
          <ellipse key={`blister-${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#f6cd85" opacity="0.4" />
        ))}
      </g>

      <circle cx="320" cy="320" r="282" fill="none" stroke="#7a3f12" strokeWidth="14" opacity="0.4" filter="url(#pb-blur-md)" />
      <circle cx="320" cy="320" r="252" fill="none" stroke="#f3c078" strokeWidth="10" opacity="0.35" filter="url(#pb-blur-md)" />
      <circle cx="320" cy="320" r="238" fill="none" stroke="#6e3c12" strokeWidth="14" opacity="0.5" filter="url(#pb-blur-md)" />

      {/* רוטב */}
      <circle cx="320" cy="320" r="232" fill="url(#pb-sauce-grad)" filter="url(#pb-edge-sauce)" />

      {/* גבינה */}
      <circle cx="320" cy="320" r="214" fill="url(#pb-cheese-grad)" filter="url(#pb-edge-cheese)" />

      <g filter="url(#pb-blur-md)">
        {CHEESE_POOLS.map(([cx, cy, rx, ry], i) => (
          <ellipse key={`pool-${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbe4a4" opacity="0.55" />
        ))}
      </g>

      <g filter="url(#pb-blur-sm)">
        {CHEESE_BROWNING.map(([cx, cy, rx, ry], i) => (
          <ellipse key={`brown-${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#b5761f" opacity="0.7" />
        ))}
      </g>

      {/* שכבת התוספות של ה־Builder */}
      {children}

      {/* ברק מאור התנור */}
      <ellipse
        cx="252"
        cy="232"
        rx="165"
        ry="120"
        fill="url(#pb-sheen-grad)"
        transform="rotate(-22 252 232)"
      />
    </svg>
  );
}
