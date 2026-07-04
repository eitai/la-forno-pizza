import { ToppingGlyph, type ToppingId } from "@/components/builder/toppings";

/**
 * M3 — מיני־פיצה פרוצדורלית (viewBox 80):
 * - fallback לכרטיסי התפריט עד שהצילומים יגיעו
 * - התמבנייל שעף לעגלה מתוך ה־Builder
 *
 * בכוונה בלי gradients/ids/פילטרים — צבעים שטוחים בשכבות, כך שאפשר לרנדר
 * כמה מופעים בעמוד בלי התנגשויות ובלי עלות רינדור.
 */

/* מיקומי תוספות קבועים על המיני־פיצה (x, y, rotation, scale) */
const SLOTS: [number, number, number, number][] = [
  [40, 27, 15, 0.42],
  [50, 44, 130, 0.4],
  [29, 42, 260, 0.42],
  [40, 52, 65, 0.36],
  [30, 30, 200, 0.36],
  [51, 31, 320, 0.38],
];

const CHEESE_POOLS: [number, number, number, number][] = [
  [33, 33, 8, 5.5],
  [48, 45, 9, 6],
  [38, 50, 6, 4],
];

const BROWNING: [number, number][] = [
  [45, 28],
  [29, 44],
  [51, 51],
  [37, 40],
];

export default function MiniPizzaSVG({
  toppingTypes = [],
  className,
}: {
  /** אילו תוספות לפזר (עד 6 מופעים, מסתובב מחזורית על הרשימה) */
  toppingTypes?: ToppingId[];
  className?: string;
}) {
  const placed =
    toppingTypes.length === 0
      ? []
      : SLOTS.map(
          (slot, i) => [toppingTypes[i % toppingTypes.length], slot] as const
        );

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      {/* צל */}
      <ellipse cx="40" cy="43" rx="36" ry="34" fill="#000000" opacity="0.35" />
      {/* קראסט */}
      <circle cx="40" cy="40" r="36" fill="#d99a4e" />
      <circle cx="40" cy="40" r="36" fill="none" stroke="#8c4718" strokeWidth="2.4" />
      <circle cx="40" cy="40" r="32.5" fill="none" stroke="#f3c078" strokeWidth="1.6" opacity="0.5" />
      {/* כתמי חריכה קטנים על הקראסט */}
      {[[40, 6.5], [69, 27], [62, 64], [17, 66], [8, 33]].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx="3.4" ry="1.9" fill="#4a2410" opacity="0.5" transform={`rotate(${i * 72} ${cx} ${cy})`} />
      ))}
      {/* רוטב */}
      <circle cx="40" cy="40" r="29" fill="#b33224" />
      {/* גבינה — קצה גלי מרומז בעזרת בליטות */}
      <circle cx="40" cy="40" r="26.5" fill="#f0c463" />
      {[15, 75, 140, 205, 265, 330].map((a, i) => (
        <circle
          key={i}
          cx={40 + 26 * Math.cos((a * Math.PI) / 180)}
          cy={40 + 26 * Math.sin((a * Math.PI) / 180)}
          r={2.6 + (i % 3) * 0.7}
          fill="#f0c463"
        />
      ))}
      {CHEESE_POOLS.map(([cx, cy, rx, ry], i) => (
        <ellipse key={`pool-${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbe4a4" opacity="0.6" />
      ))}
      {BROWNING.map(([cx, cy], i) => (
        <ellipse key={`brown-${i}`} cx={cx} cy={cy} rx="2.6" ry="1.8" fill="#b5761f" opacity="0.65" />
      ))}
      {/* תוספות */}
      {placed.map(([type, [x, y, rot, s]], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <ToppingGlyph type={type} />
        </g>
      ))}
      {/* ברק */}
      <ellipse cx="32" cy="30" rx="16" ry="11" fill="#ffffff" opacity="0.14" transform="rotate(-22 32 30)" />
    </svg>
  );
}
