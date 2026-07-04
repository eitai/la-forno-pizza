/**
 * M3 — קטלוג התוספות של בונה הפיצה + צורות ה־SVG שלהן.
 *
 * כל תוספת מצוירת פרוצדורלית בסגנון PizzaSVG (שכבות צבע, קווי מתאר, הבהובי אור) —
 * אבל בכוונה בלי gradients/ids, כדי שאפשר יהיה לרנדר אותה בכל מקום (פאנל, פיצה,
 * מיני־פיצה בתפריט) בלי התנגשויות מזהים.
 *
 * הפיזור על הפיצה דטרמיניסטי (PRNG עם seed) — זהה בשרת ובלקוח.
 */

export type ToppingId =
  | "pepperoni"
  | "basil"
  | "olives"
  | "mushrooms"
  | "onion"
  | "chili"
  | "tomatoes"
  | "corn";

export interface ToppingDef {
  id: ToppingId;
  name: string;
  /** תוספת מחיר בש"ח */
  price: number;
  /** כמה מופעים נופלים על הפיצה (מוגבל ל־10) */
  count: number;
  /** סקייל בסיס של הצורה על הפיצה (viewBox 640) */
  pizzaScale: number;
  /** סקייל לאייקון בפאנל (viewBox 48) */
  iconScale: number;
  /** רדיוס פיזור מקסימלי מהמרכז — שומר מרחק מהקראסט */
  rMax: number;
  seed: number;
}

export const TOPPINGS: ToppingDef[] = [
  { id: "pepperoni", name: "פפרוני",       price: 6, count: 7,  pizzaScale: 1,    iconScale: 0.8,  rMax: 158, seed: 41 },
  { id: "basil",     name: "בזיליקום",     price: 4, count: 6,  pizzaScale: 1.35, iconScale: 1.05, rMax: 168, seed: 97 },
  { id: "olives",    name: "זיתים",        price: 4, count: 9,  pizzaScale: 1.2,  iconScale: 1.5,  rMax: 176, seed: 23 },
  { id: "mushrooms", name: "פטריות",       price: 5, count: 7,  pizzaScale: 1.2,  iconScale: 1.05, rMax: 166, seed: 59 },
  { id: "onion",     name: "בצל סגול",     price: 3, count: 7,  pizzaScale: 1.25, iconScale: 1.15, rMax: 172, seed: 71 },
  { id: "chili",     name: "פלפל חריף",    price: 4, count: 8,  pizzaScale: 1.15, iconScale: 1.45, rMax: 176, seed: 13 },
  { id: "tomatoes",  name: "עגבניות שרי",  price: 5, count: 7,  pizzaScale: 1.1,  iconScale: 1.25, rMax: 162, seed: 87 },
  { id: "corn",      name: "תירס",         price: 3, count: 9,  pizzaScale: 1.2,  iconScale: 1.45, rMax: 178, seed: 31 },
];

export const TOPPING_BY_ID = Object.fromEntries(
  TOPPINGS.map((t) => [t.id, t])
) as Record<ToppingId, ToppingDef>;

/* ---------------------------------------------------------------------------
   פיזור דטרמיניסטי — זווית זהב + PRNG, כמו ב־ScrubStory אבל עם seed לכל תוספת
--------------------------------------------------------------------------- */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ScatterItem {
  x: number;
  y: number;
  rot: number;
  s: number;
  /** רוטציה נוספת בזמן הנפילה (מעלות) */
  spin: number;
}

function makeScatter(def: ToppingDef): ScatterItem[] {
  const rnd = mulberry32(def.seed);
  const angleOffset = rnd() * 360;
  const rMin = 34;
  return Array.from({ length: def.count }, (_, i) => {
    const angle = ((angleOffset + i * 137.508 + rnd() * 30) * Math.PI) / 180;
    const radius =
      rMin +
      (def.rMax - rMin) * Math.sqrt((i + 0.5) / def.count) +
      (rnd() - 0.5) * 18;
    return {
      x: Math.round(320 + Math.cos(angle) * radius),
      y: Math.round(320 + Math.sin(angle) * radius),
      rot: Math.round(rnd() * 360),
      s: Math.round((0.88 + rnd() * 0.3) * 100) / 100,
      spin: Math.round(70 + rnd() * 150) * (rnd() > 0.5 ? 1 : -1),
    };
  });
}

export const SCATTERS: Record<ToppingId, ScatterItem[]> = Object.fromEntries(
  TOPPINGS.map((t) => [t.id, makeScatter(t)])
) as Record<ToppingId, ScatterItem[]>;

/* ---------------------------------------------------------------------------
   הצורות — ממורכזות סביב (0,0)
--------------------------------------------------------------------------- */

function PepperoniGlyph() {
  return (
    <g>
      <circle r="26" fill="#b33224" stroke="#6e1b10" strokeWidth="2.4" />
      <circle r="19" fill="#ce4e38" opacity="0.45" cx="-4" cy="-5" />
      <circle r="21" fill="none" stroke="#e06a4a" strokeWidth="2.4" opacity="0.4" />
      <path
        d="M 6 19 A 20 20 0 0 0 19 6"
        fill="none"
        stroke="#4a120b"
        strokeWidth="3.6"
        strokeLinecap="round"
        opacity="0.6"
      />
      {[
        [-8, -6, 2.4],
        [7, -9, 1.8],
        [9, 6, 2.2],
        [-3, 10, 1.9],
        [-13, 3, 1.5],
        [1, -1, 1.7],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#e89c82" opacity="0.75" />
      ))}
      <ellipse cx="-8" cy="-10" rx="9" ry="4.5" fill="#ffffff" opacity="0.16" transform="rotate(-28)" />
    </g>
  );
}

function BasilGlyph() {
  return (
    <g>
      <path
        d="M0 -17 C 9 -13, 12 -2, 7 9 C 4.5 14.5, 0 18, 0 18 C 0 18, -4.5 14.5, -7 9 C -12 -2, -9 -13, 0 -17 Z"
        fill="#4a8a42"
        stroke="#26521f"
        strokeWidth="0.9"
      />
      <path
        d="M-2 -14 C 5 -10, 8 -2, 4.5 7 C 3 11, 0 14.5, 0 14.5 C 0 14.5 6 8 7 1 C 8 -6 5 -12 -2 -14 Z"
        fill="#3a7233"
        opacity="0.7"
      />
      <path d="M0 -13 C 1.5 -6, 1.5 5, 0 14" fill="none" stroke="#a8cd8a" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
      <path d="M0 -5 C 3 -4, 5 -2, 6.2 1" fill="none" stroke="#a8cd8a" strokeWidth="0.7" strokeLinecap="round" opacity="0.45" />
      <path d="M0 2 C -3 3, -5 5, -6 8" fill="none" stroke="#a8cd8a" strokeWidth="0.7" strokeLinecap="round" opacity="0.45" />
    </g>
  );
}

function OliveGlyph() {
  return (
    <g>
      <circle r="12" fill="#33301e" stroke="#191609" strokeWidth="1.6" />
      <circle r="9" cx="-1.5" cy="-2" fill="#4a4529" opacity="0.55" />
      {/* חור הפרוסה — הגבינה מציצה מתחת */}
      <circle r="5" fill="#c78f2f" />
      <circle r="5" fill="none" stroke="#1a170c" strokeWidth="1.4" opacity="0.9" />
      <path d="M -7.5 -6 A 9.5 9.5 0 0 1 -1 -9.5" fill="none" stroke="#8a8258" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function MushroomGlyph() {
  return (
    <g>
      {/* פרוסת פטרייה בפרופיל: כיפה + רגל */}
      <path
        d="M -17 1 C -17 -13, -8 -19, 0 -19 C 8 -19, 17 -13, 17 1 L 7 1 L 7 12 C 7 15, 4 16.5, 0 16.5 C -4 16.5, -7 15, -7 12 L -7 1 Z"
        fill="#e9dcc3"
        stroke="#a98c66"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* הצללת הכיפה */}
      <path
        d="M -17 1 C -17 -13, -8 -19, 0 -19 C 8 -19, 17 -13, 17 1 L 11.5 1 C 11.5 -9, 6 -14.5, 0 -14.5 C -6 -14.5, -11.5 -9, -11.5 1 Z"
        fill="#c9ac83"
        opacity="0.75"
      />
      {/* קווי זימים */}
      {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
        <line key={i} x1={x} y1={1.5} x2={x * 0.75} y2={-4} stroke="#b3946c" strokeWidth="1.1" opacity="0.6" />
      ))}
      <ellipse cx="-5" cy="-13" rx="5" ry="2.4" fill="#fdf6e8" opacity="0.5" transform="rotate(-18)" />
    </g>
  );
}

function OnionGlyph() {
  return (
    <g fill="none" strokeLinecap="round">
      {/* סהרון של בצל סגול — קשתות קונצנטריות */}
      <path d="M -16 7 C -10 -11, 10 -11, 16 7" stroke="#7d2f79" strokeWidth="6" />
      <path d="M -15 6.4 C -9.5 -9.6, 9.5 -9.6, 15 6.4" stroke="#a24b9e" strokeWidth="4" />
      <path d="M -11.5 5 C -7 -6.5, 7 -6.5, 11.5 5" stroke="#d5a3d2" strokeWidth="2.6" />
      <path d="M -8 4 C -5 -3.5, 5 -3.5, 8 4" stroke="#efdff0" strokeWidth="1.6" opacity="0.9" />
    </g>
  );
}

function ChiliGlyph() {
  return (
    <g>
      {/* טבעת צ'ילי אדומה */}
      <circle r="11" fill="#d7402b" stroke="#8f2013" strokeWidth="2" />
      <circle r="6" fill="#f2b795" />
      <circle r="6" fill="none" stroke="#b33a24" strokeWidth="1.2" opacity="0.55" />
      {/* גרעינים */}
      <circle cx="0" cy="-3.4" r="1.5" fill="#f7e3b8" />
      <circle cx="3" cy="2" r="1.4" fill="#f7e3b8" />
      <circle cx="-3" cy="2.4" r="1.4" fill="#f7e3b8" />
      <path d="M -7.5 -5.5 A 9 9 0 0 1 -1 -8.8" fill="none" stroke="#ff8a70" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function TomatoGlyph() {
  return (
    <g>
      {/* חצי עגבניית שרי, מבט מלמעלה על החתך */}
      <circle r="14" fill="#c93a24" stroke="#8f2013" strokeWidth="1.8" />
      <circle r="10.5" fill="#e05238" />
      {/* מדורי גרעינים */}
      {[30, 120, 210, 300].map((a, i) => (
        <path
          key={i}
          d="M 0 -2 C 2.6 -4.4, 6 -6.4, 8 -5 C 9.4 -3.8, 8 -1, 5 0.6 C 3 1.6, 0.8 1.4, 0 -2 Z"
          fill="#f0a24a"
          opacity="0.9"
          transform={`rotate(${a})`}
        />
      ))}
      <circle r="3" fill="#e8825e" />
      <ellipse cx="-4.5" cy="-6" rx="4.5" ry="2.2" fill="#ffffff" opacity="0.22" transform="rotate(-30)" />
    </g>
  );
}

function CornGlyph() {
  return (
    <g>
      {/* אשכול של שלושה גרגירים */}
      {[
        { x: -7, y: 4.5, r: -16 },
        { x: 7, y: 3.5, r: 22 },
        { x: 0, y: -6, r: 4 },
      ].map(({ x, y, r }, i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path
            d="M 0 -5.4 C 3.8 -5.4, 5.4 -2.8, 5.4 0.4 C 5.4 3.6, 3.2 5.4, 0 5.4 C -3.2 5.4, -5.4 3.6, -5.4 0.4 C -5.4 -2.8, -3.8 -5.4, 0 -5.4 Z"
            fill="#f2c53d"
            stroke="#c9922a"
            strokeWidth="1.1"
          />
          <circle cx="-1.6" cy="-1.6" r="1.6" fill="#fbe58e" />
        </g>
      ))}
    </g>
  );
}

const GLYPHS: Record<ToppingId, () => React.ReactElement> = {
  pepperoni: PepperoniGlyph,
  basil: BasilGlyph,
  olives: OliveGlyph,
  mushrooms: MushroomGlyph,
  onion: OnionGlyph,
  chili: ChiliGlyph,
  tomatoes: TomatoGlyph,
  corn: CornGlyph,
};

/** צורת תוספת ממורכזת ב־(0,0) — לשימוש בתוך <svg> קיים. */
export function ToppingGlyph({ type }: { type: ToppingId }) {
  const Glyph = GLYPHS[type];
  return <Glyph />;
}

/** אייקון תוספת עצמאי לפאנל הבחירה. */
export function ToppingIcon({
  type,
  className,
}: {
  type: ToppingId;
  className?: string;
}) {
  const def = TOPPING_BY_ID[type];
  return (
    <svg viewBox="-24 -24 48 48" className={className} aria-hidden="true">
      <g transform={`scale(${def.iconScale})`}>
        <ToppingGlyph type={type} />
      </g>
    </svg>
  );
}
