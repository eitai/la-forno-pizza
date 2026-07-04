"use client";

/**
 * M2 — סצנת ה־Scroll-Scrub "מהבצק לתנור"
 *
 * Section מוצמד (pinned) בגובה ~500vh (דסקטופ) / ~330vh (מובייל):
 * timeline יחיד של GSAP עם scrub מניע שישה שלבים —
 * בצק ⇐ רוטב ⇐ גבינה ⇐ תוספות ⇐ תנור ⇐ מוכנה.
 *
 * כל הגרפיקה היא SVG פרוצדורלי בסגנון PizzaSVG של ה־Hero (מסונן ב־feTurbulence).
 * prefers-reduced-motion: אין pin ואין scrub — מוצג fallback סטטי רגוע.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PizzaSVG from "@/components/PizzaSVG";

gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------------
   Stage copy (shared by the animated captions and the reduced-motion fallback)
--------------------------------------------------------------------------- */
const STAGES = [
  { name: "בצק", caption: "הכל מתחיל בבצק של 48 שעות" },
  { name: "רוטב", caption: "עגבניות סן מרצאנו" },
  { name: "גבינה", caption: "מוצרלה טרייה" },
  { name: "תוספות", caption: "תוספות מהשוק" },
  { name: "תנור", caption: "380 מעלות. 90 שניות." },
  { name: "מוכנה", caption: "חמה, פריכה, מושלמת." },
];

/* ---------------------------------------------------------------------------
   Deterministic scatter (seeded PRNG → identical on server & client renders)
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

type ScatterItem = {
  x: number;
  y: number;
  rot: number;
  s: number;
  fall: number; // extra fall distance (svg units)
  spin: number; // extra rotation while falling (deg)
};

/** Golden-angle distribution around (320,320) — natural, non-clumpy, deterministic. */
function makeScatter(
  count: number,
  rMin: number,
  rMax: number,
  seed: number
): ScatterItem[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const angle = ((i * 137.508 + rnd() * 34) * Math.PI) / 180;
    const radius =
      rMin + (rMax - rMin) * Math.sqrt((i + 0.5) / count) + (rnd() - 0.5) * 22;
    return {
      x: Math.round(320 + Math.cos(angle) * radius),
      y: Math.round(320 + Math.sin(angle) * radius),
      rot: Math.round(rnd() * 360),
      s: Math.round((0.85 + rnd() * 0.4) * 100) / 100,
      fall: Math.round(rnd() * 170),
      spin: Math.round(80 + rnd() * 160) * (rnd() > 0.5 ? 1 : -1),
    };
  });
}

/* Mozzarella shreds — capped at 30 elements */
const SHREDS = makeScatter(30, 8, 190, 101).map((s, i) => ({
  ...s,
  len: 22 + ((i * 53) % 17),
}));

/* Market toppings: 6 basil, 7 olive, 5 mushroom — 18 elements */
const TOPPING_TYPES = [
  "basil", "olive", "mushroom", "olive", "basil", "olive",
  "mushroom", "basil", "olive", "mushroom", "olive", "basil",
  "mushroom", "olive", "basil", "mushroom", "olive", "basil",
] as const;
const TOPPINGS = makeScatter(18, 42, 172, 202);
const TOPPING_SCALE: Record<(typeof TOPPING_TYPES)[number], number> = {
  basil: 1.6,
  olive: 1.1,
  mushroom: 1.2,
};

/* Ember sparks inside the oven (oven svg coords, 480x640) — 12 elements */
const SPARKS = (() => {
  const rnd = mulberry32(303);
  return Array.from({ length: 12 }, () => ({
    x: Math.round(178 + rnd() * 128),
    y: Math.round(410 + rnd() * 150),
    r: Math.round((1.8 + rnd() * 2.4) * 10) / 10,
    rise: Math.round(90 + rnd() * 120),
    delay: Math.round(rnd() * 105) / 100,
    dur: Math.round((0.4 + rnd() * 0.25) * 100) / 100,
  }));
})();

/* Sauce swirl — archimedean spiral polyline around (320,320) */
const SPIRAL_PATH = (() => {
  let d = "M 320 320";
  for (let deg = 15; deg <= 1260; deg += 15) {
    const t = (deg * Math.PI) / 180;
    const r = 12 + (192 - 12) * (deg / 1260);
    d += ` L ${(320 + Math.cos(t) * r).toFixed(1)} ${(320 + Math.sin(t) * r).toFixed(1)}`;
  }
  return d;
})();

/* Char spots on the baked crust rim (echoes PizzaSVG) */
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

/* Browned bubbling spots on the baked cheese (echoes PizzaSVG) */
const CHEESE_BROWNING: [number, number, number, number][] = [
  [230, 330, 16, 11],
  [355, 182, 13, 9],
  [428, 298, 15, 10],
  [300, 242, 11, 8],
  [262, 428, 14, 9],
  [408, 438, 12, 8],
  [345, 332, 10, 7],
  [187, 272, 12, 8],
  [320, 128, 18, 10],
  [478, 400, 15, 9],
  [160, 390, 14, 9],
  [330, 508, 16, 9],
];

/* Melted lighter cheese pools (echoes PizzaSVG) */
const CHEESE_POOLS: [number, number, number, number][] = [
  [252, 252, 62, 42],
  [400, 372, 70, 46],
  [302, 402, 50, 34],
  [392, 220, 44, 30],
  [210, 350, 38, 28],
];

/* Raw-dough docking dimples */
const DIMPLES = (() => {
  const rnd = mulberry32(404);
  return Array.from({ length: 14 }, (_, i) => {
    const a = ((i * 137.508 + rnd() * 30) * Math.PI) / 180;
    const r = 30 + 180 * Math.sqrt((i + 0.5) / 14);
    return {
      x: Math.round(320 + Math.cos(a) * r),
      y: Math.round(320 + Math.sin(a) * r),
      rx: Math.round((7 + rnd() * 6) * 10) / 10,
      ry: Math.round((5 + rnd() * 4) * 10) / 10,
    };
  });
})();

/* Oven arch stone seams (upper half of the arch) */
const OVEN_SEAMS = [-72, -48, -24, 0, 24, 48, 72].map((a) => {
  const t = (a * Math.PI) / 180;
  return {
    x1: Math.round(240 + 128 * Math.sin(t)),
    y1: Math.round(352 - 128 * Math.cos(t)),
    x2: Math.round(240 + 204 * Math.sin(t)),
    y2: Math.round(352 - 204 * Math.cos(t)),
  };
});

const HIDDEN = { opacity: 0 } as const;
const HIDDEN_VIS = { opacity: 0, visibility: "hidden" } as const;

/* ---------------------------------------------------------------------------
   Timeline stage boundaries (timeline "seconds" — proportional under scrub).
   Total 10.4 → progress ranges:
   בצק 0–16% · רוטב 16–33% · גבינה 33–51% · תוספות 51–67% · תנור 67–87% · מוכנה 87–100%
--------------------------------------------------------------------------- */
const T = { sauce: 1.7, cheese: 3.4, top: 5.3, oven: 7.0, done: 9.0, end: 10.4 };

export default function ScrubStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { mobile } = ctx.conditions as { mobile: boolean };
        const q = gsap.utils.selector(section);

        const captions = q("[data-caption]");
        const litDots = q("[data-dot-lit]");
        const shreds = q("[data-shred]");
        const tops = q("[data-topping]");
        const sparks = q("[data-spark]");
        const ball = q("[data-dough-ball]");
        const disc = q("[data-dough-disc]");
        const flour = q("[data-flour]");
        const ladle = q("[data-ladle]");
        const stream = q("[data-stream]");
        const sauce = q("[data-sauce]");
        const swirl = q("[data-swirl]");
        const shredsWrap = q("[data-shreds]");
        const melt = q("[data-cheese-melt]");
        const bake = q("[data-bake]");
        const pizza = q("[data-pizza]");
        const oven = q("[data-oven]");
        const mouthGlow = q("[data-mouth-glow]");
        const heat = q("[data-heat]");
        const slices = q("[data-slice-line]");
        const cta = q("[data-cta]");

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            id: "scrub-story",
            trigger: section,
            start: "top top",
            end: mobile ? "+=230%" : "+=400%",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        const showCaption = (i: number, at: number, hideAt?: number) => {
          tl.fromTo(
            captions[i],
            { autoAlpha: 0, y: 44 },
            { autoAlpha: 1, y: 0, duration: 0.35 },
            at
          );
          tl.to(litDots[i], { opacity: 1, duration: 0.12, ease: "none" }, at);
          if (hideAt !== undefined) {
            tl.to(
              captions[i],
              { autoAlpha: 0, y: -30, duration: 0.28, ease: "power1.in" },
              hideAt - 0.32
            );
          }
        };

        /* Ember progress line — fills across the whole pin */
        tl.fromTo(
          q("[data-progress-fill]"),
          { scaleY: 0 },
          { scaleY: 1, duration: T.end, ease: "none", transformOrigin: "50% 0%" },
          0
        );

        /* NOTE: svgOrigin של GSAP אינו יציב תחת scrub (מטריצות מצטברות),
           ו־transformOrigin בפיקסלים נמדד מפינת ה־bbox — לכן כל שכבה עטופה
           ב־translate סטטי כך שציר הטרנספורמציה הוא (0,0) המקומי, ואת
           נקודת המוצא המדויקת מחשבים פעם אחת מ־getBBox(). */
        const setLocalOrigin = (els: Element[]) => {
          els.forEach((el) => {
            const bb = (el as SVGGraphicsElement).getBBox();
            gsap.set(el, { transformOrigin: `${-bb.x}px ${-bb.y}px` });
          });
        };
        setLocalOrigin([...ball, ...disc, ...sauce, ...melt, ...flour, ...ladle, ...stream]);

        /* ------------------------- שלב 1 · בצק (0–1.7) ------------------- */
        showCaption(0, 0.08, T.sauce);
        tl.to(ball, { scaleY: 0.8, scaleX: 1.18, duration: 0.3, ease: "power2.inOut" }, 0.12)
          .to(ball, { scaleY: 0.94, scaleX: 1.06, duration: 0.16, ease: "power1.inOut" }, 0.44)
          .to(ball, { scaleY: 0.2, scaleX: 1.95, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.66);
        tl.fromTo(
          disc,
          { opacity: 0, scale: 0.52 },
          { opacity: 1, scale: 1, duration: 0.55 },
          0.82
        );
        tl.fromTo(
          flour,
          { opacity: 0, scale: 0.6 },
          { opacity: 0.5, scale: 1.25, duration: 0.2, ease: "power1.out" },
          0.88
        ).to(flour, { opacity: 0, scale: 1.55, duration: 0.32, ease: "power1.in" }, 1.1);

        /* ------------------------- שלב 2 · רוטב (1.7–3.4) ---------------- */
        showCaption(1, T.sauce + 0.06, T.cheese);
        tl.fromTo(
          ladle,
          { autoAlpha: 0, x: 250, y: -190, rotation: 24 },
          { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: 0.35 },
          1.78
        )
          .to(ladle, { rotation: -34, duration: 0.22, ease: "power2.inOut" }, 2.14)
          .set(stream, { opacity: 1 }, 2.34)
          .fromTo(stream, { scaleY: 0 }, { scaleY: 1, duration: 0.16, ease: "none" }, 2.34)
          .set(sauce, { opacity: 1 }, 2.36)
          .fromTo(
            sauce,
            { scale: 0.001, rotation: -260 },
            { scale: 1, rotation: 0, duration: 0.85, ease: "power1.inOut" },
            2.36
          )
          .to(stream, { scaleY: 0, duration: 0.14, ease: "none" }, 2.9)
          .set(stream, { opacity: 0 }, 3.06)
          .to(ladle, { rotation: 2, duration: 0.16 }, 2.96)
          .to(ladle, { autoAlpha: 0, x: 250, y: -150, rotation: 18, duration: 0.26, ease: "power2.in" }, 3.12)
          .to(swirl, { opacity: 0, duration: 0.28, ease: "none" }, 3.08);

        /* ------------------------- שלב 3 · גבינה (3.4–5.3) --------------- */
        showCaption(2, T.cheese + 0.06, T.top);
        tl.from(
          shreds,
          {
            y: (i: number) => -(540 + SHREDS[i].fall),
            rotation: (i: number) => `+=${SHREDS[i].spin}`,
            transformOrigin: "50% 50%",
            duration: 0.55,
            ease: "power1.in",
            stagger: 0.024,
          },
          3.52
        );
        tl.fromTo(
          shreds,
          { opacity: 0 },
          { opacity: 1, duration: 0.1, ease: "none", stagger: 0.024 },
          3.52
        );
        tl.fromTo(
          melt,
          { opacity: 0, scale: 0.93 },
          { opacity: 1, scale: 1, duration: 0.4 },
          4.92
        );
        tl.to(shredsWrap, { opacity: 0, duration: 0.3, ease: "none" }, 4.98);

        /* ------------------------- שלב 4 · תוספות (5.3–7.0) -------------- */
        showCaption(3, T.top + 0.06, T.oven);
        tl.set(q("[data-toppings]"), { visibility: "visible" }, 5.4);
        tl.from(
          tops,
          {
            y: (i: number) => -(500 + TOPPINGS[i].fall),
            rotation: (i: number) => `+=${TOPPINGS[i].spin}`,
            transformOrigin: "50% 50%",
            duration: 0.5,
            ease: "power1.in",
            stagger: 0.052,
          },
          5.44
        );
        tl.fromTo(
          tops,
          { opacity: 0 },
          { opacity: 1, duration: 0.09, ease: "none", stagger: 0.052 },
          5.44
        );

        /* ------------------------- שלב 5 · תנור (7.0–9.0) ---------------- */
        showCaption(4, T.oven + 0.06, T.done);
        tl.fromTo(
          oven,
          { opacity: 0, xPercent: -60 },
          { opacity: 1, xPercent: 0, duration: 0.5 },
          T.oven
        );
        tl.to(heat, { opacity: 0.55, duration: 0.9, ease: "power1.inOut" }, 7.25);
        tl.to(
          pizza,
          { xPercent: -44, scale: 0.4, rotation: -4, duration: 0.9, ease: "power2.inOut", transformOrigin: "50% 50%" },
          7.4
        );
        tl.to(pizza, { opacity: 0, duration: 0.18, ease: "power1.in" }, 8.16);
        tl.set(bake, { opacity: 1 }, 8.4); // הפיצה "נאפית" בפנים
        tl.to(mouthGlow, { opacity: 1, duration: 0.35, ease: "power1.inOut" }, 8.05).to(
          mouthGlow,
          { opacity: 0.55, duration: 0.35, ease: "power1.inOut" },
          8.6
        );
        SPARKS.forEach((s, i) => {
          const at = 7.35 + s.delay;
          tl.fromTo(sparks[i], { opacity: 0, y: 0 }, { opacity: 0.95, duration: 0.07, ease: "none" }, at)
            .to(sparks[i], { y: -s.rise, duration: s.dur, ease: "power1.out" }, at)
            .to(sparks[i], { opacity: 0, duration: s.dur * 0.45, ease: "none" }, at + s.dur * 0.55);
        });

        /* ------------------------- שלב 6 · מוכנה (9.0–10.4) -------------- */
        tl.to(pizza, { opacity: 1, duration: 0.12, ease: "none" }, 8.98);
        tl.to(pizza, { xPercent: 0, scale: 1, rotation: 0, duration: 0.75, ease: "power3.out" }, 9.06);
        tl.to(oven, { xPercent: -60, opacity: 0, duration: 0.45, ease: "power2.in" }, 9.18);
        tl.to(heat, { opacity: 0.16, duration: 0.6, ease: "power1.inOut" }, 9.2);
        showCaption(5, 9.5);
        tl.fromTo(
          slices,
          { opacity: 0 },
          { opacity: 0.6, duration: 0.22, stagger: 0.09, ease: "none" },
          9.72
        );
        tl.fromTo(cta, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 9.92);
        /* buffer שקט כדי שה־pin ישתחרר על פריים סופי נקי */
        tl.to({}, { duration: 0.13 }, T.end - 0.13);
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="story"
      aria-label="הסיפור שלנו — מהבצק לתנור"
      className="relative border-t border-line/40 bg-surface/50"
    >
      {/* ================= הבמה המוצמדת (מוסתרת ב־reduced motion) ========= */}
      <div className="relative flex h-svh flex-col overflow-hidden motion-reduce:hidden">
        <h2 className="sr-only">מהבצק לתנור</h2>

        {/* קיקר קבוע */}
        <p className="pointer-events-none relative z-20 pt-20 text-center text-[11px] font-medium tracking-[0.3em] text-ember md:pt-24 md:text-xs">
          הסיפור שלנו · מהבצק לתנור
        </p>

        {/* כתוביות — נערמות זו על זו ומתחלפות עם הגלילה */}
        <div className="pointer-events-none relative z-20 mx-auto mt-3 h-32 w-full max-w-3xl px-6 text-center md:mt-5 md:h-40">
          {STAGES.map((s, i) => (
            <div
              key={i}
              data-caption
              style={HIDDEN_VIS}
              className="absolute inset-x-0 top-0"
            >
              <p className="text-xs font-medium tracking-widest text-ember sm:text-sm">
                {i < 5 ? `שלב ${i + 1} · ${s.name}` : "מוכנה"}
              </p>
              <p className="mt-2 font-display text-5xl font-bold leading-none text-cream sm:text-6xl md:text-7xl">
                {s.caption}
              </p>
              {i === 5 && (
                <a
                  data-cta
                  href="#builder"
                  style={HIDDEN_VIS}
                  className="pointer-events-auto mt-7 inline-flex items-center justify-center rounded-full bg-ember px-8 py-4 text-lg font-bold text-cream shadow-[0_0_40px_rgba(232,89,12,0.35)] transition hover:bg-ember-bright hover:shadow-[0_0_55px_rgba(255,122,47,0.45)]"
                >
                  עכשיו תורך — תבנה אחת
                </a>
              )}
            </div>
          ))}
        </div>

        {/* הזירה: פיצה במרכז + תנור בשוליים.
            isolate ⇐ שכבת העומק של התנור (z שלילי) נשארת בתוך הסצנה,
            כך שהפיצה מחליקה בין עומק התנור לחזיתו — דרך הפתח. */}
        <div className="relative z-0 flex w-full flex-1 items-center justify-center">
          <div className="relative isolate aspect-square w-[min(88vw,46svh)] md:w-[min(46vw,58svh)] lg:w-[min(40vw,62svh)]">
            {/* עומק התנור — מאחורי הפיצה */}
            <div className="pointer-events-none absolute left-[-30%] top-1/2 -z-10 aspect-[3/4] w-[72%] -translate-y-1/2">
              <div data-oven className="h-full w-full opacity-0 will-change-transform">
                <OvenBackSVG />
              </div>
            </div>
            <SceneSVG />
            {/* חזית התנור (הקשת עם פתח) — מעל הפיצה */}
            <div className="pointer-events-none absolute left-[-30%] top-1/2 aspect-[3/4] w-[72%] -translate-y-1/2">
              <div data-oven className="h-full w-full opacity-0 will-change-transform">
                <OvenFrontSVG />
              </div>
            </div>
          </div>
        </div>

        {/* שכבת חום — מתחממת בשלב התנור */}
        <div
          data-heat
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 28% 62%, rgba(255,122,47,0.5), rgba(232,89,12,0.18) 45%, transparent 72%)",
          }}
        />

        {/* חיווי התקדמות — קו אמבר דק + 6 נקודות */}
        <div
          aria-hidden="true"
          className="absolute start-5 top-1/2 z-30 -translate-y-1/2 md:start-8"
        >
          <div className="relative h-44 w-[3px] rounded-full bg-line/70 md:h-56">
            <div
              data-progress-fill
              className="absolute inset-0 origin-top scale-y-0 rounded-full bg-ember"
            />
            {STAGES.map((_, i) => (
              <span
                key={i}
                className="absolute left-1/2 size-[9px] rounded-full border border-line bg-surface-raised"
                style={{ top: `${i * 20}%`, transform: "translate(-50%, -50%)" }}
              >
                <span
                  data-dot-lit
                  className="absolute inset-0 rounded-full bg-ember-bright opacity-0 shadow-[0_0_8px_rgba(255,122,47,0.8)]"
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ================= Fallback רגוע ל־prefers-reduced-motion ========= */}
      <div className="hidden motion-reduce:block">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <p className="text-sm font-medium tracking-widest text-ember">
            הסיפור שלנו
          </p>
          <h2 className="mt-3 font-display text-5xl font-bold text-cream sm:text-7xl">
            מהבצק לתנור
          </h2>
          <PizzaSVG className="mx-auto mt-12 w-60 sm:w-72" />
          <ol className="mx-auto mt-14 max-w-xl space-y-8 text-start">
            {STAGES.map((s, i) => (
              <li key={i} className="flex items-baseline gap-5">
                <span className="font-display text-3xl font-bold text-ember/80">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-sm font-medium tracking-widest text-muted">
                    {s.name}
                  </h3>
                  <p className="mt-1 font-display text-3xl font-bold leading-tight text-cream sm:text-4xl">
                    {s.caption}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <a
            href="#builder"
            className="mt-14 inline-flex items-center justify-center rounded-full bg-ember px-8 py-4 text-lg font-bold text-cream transition hover:bg-ember-bright"
          >
            עכשיו תורך — תבנה אחת
          </a>
        </div>
      </div>
    </section>
  );
}

/* ===========================================================================
   הפיצה הנבנית — SVG פרוצדורלי (סגנון PizzaSVG, מזהים בתחילית ss- למניעת
   התנגשות עם ה־defs של ה־Hero)
=========================================================================== */
function SceneSVG() {
  return (
    <svg
      data-pizza
      viewBox="0 0 640 640"
      className="h-full w-full will-change-transform"
      role="img"
      aria-label="פיצה נבנית שלב אחר שלב: בצק, רוטב, גבינה ותוספות — ואז נאפית בתנור אבן"
    >
      <defs>
        <radialGradient id="ss-doughball-grad" cx="42%" cy="36%" r="68%">
          <stop offset="0%" stopColor="#f2e3bd" />
          <stop offset="55%" stopColor="#e3cb99" />
          <stop offset="100%" stopColor="#b98f5c" />
        </radialGradient>

        <radialGradient id="ss-rawdough-grad" cx="50%" cy="47%" r="55%">
          <stop offset="0%" stopColor="#eedcb0" />
          <stop offset="60%" stopColor="#e0c48f" />
          <stop offset="88%" stopColor="#cfa969" />
          <stop offset="100%" stopColor="#b98f52" />
        </radialGradient>

        <radialGradient id="ss-crust-grad" cx="50%" cy="47%" r="55%">
          <stop offset="0%" stopColor="#f2bc6e" />
          <stop offset="52%" stopColor="#e2a458" />
          <stop offset="78%" stopColor="#ce8640" />
          <stop offset="91%" stopColor="#ac6226" />
          <stop offset="100%" stopColor="#8c4718" />
        </radialGradient>

        <radialGradient id="ss-sauce-grad" cx="48%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#d44e35" />
          <stop offset="55%" stopColor="#be3a26" />
          <stop offset="100%" stopColor="#93251a" />
        </radialGradient>

        <radialGradient id="ss-cheese-grad" cx="47%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#f9db8b" />
          <stop offset="42%" stopColor="#f0c463" />
          <stop offset="76%" stopColor="#e5ad47" />
          <stop offset="100%" stopColor="#d09330" />
        </radialGradient>

        <linearGradient id="ss-basil-grad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#5ca452" />
          <stop offset="100%" stopColor="#2c6128" />
        </linearGradient>

        <linearGradient id="ss-steel-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a8378" />
          <stop offset="45%" stopColor="#57524c" />
          <stop offset="100%" stopColor="#37332f" />
        </linearGradient>

        <radialGradient id="ss-sheen-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* צל רך ללא feGaussianBlur — זול יותר ובלי ארטיפקטים ברסטריזציה */}
        <radialGradient id="ss-shadow-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
          <stop offset="62%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <filter id="ss-edge-crust" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="22" />
        </filter>
        <filter id="ss-edge-sauce" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" />
        </filter>
        <filter id="ss-edge-cheese" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="11" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="32" />
        </filter>

        <filter id="ss-blur-sm" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="ss-blur-md" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="ss-topping-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#3a1104" floodOpacity="0.45" />
        </filter>

        {/* עלה בזיליקום (זהה בסגנונו ל־PizzaSVG) */}
        <g id="ss-basil-leaf">
          <path
            d="M0 -17 C 9 -13, 12 -2, 7 9 C 4.5 14.5, 0 18, 0 18 C 0 18, -4.5 14.5, -7 9 C -12 -2, -9 -13, 0 -17 Z"
            fill="url(#ss-basil-grad)"
            stroke="#234d20"
            strokeWidth="0.8"
          />
          <path d="M0 -13 C 1.5 -6, 1.5 5, 0 14" fill="none" stroke="#a8cd8a" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
          <path d="M0 -5 C 3 -4, 5 -2, 6.2 1" fill="none" stroke="#a8cd8a" strokeWidth="0.7" strokeLinecap="round" opacity="0.45" />
          <path d="M0 2 C -3 3, -5 5, -6 8" fill="none" stroke="#a8cd8a" strokeWidth="0.7" strokeLinecap="round" opacity="0.45" />
        </g>

        {/* פרוסת זית */}
        <g id="ss-olive">
          <circle r="14" fill="#332d28" stroke="#1b1714" strokeWidth="1.5" />
          <circle r="6" fill="#e8c465" />
          <circle r="6" fill="none" stroke="#15100c" strokeWidth="2" opacity="0.5" />
          <path d="M -8 -8 A 11 11 0 0 1 6 -10" stroke="#8a8074" strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round" />
        </g>

        {/* פרוסת פטרייה */}
        <g id="ss-mushroom">
          <path
            d="M -17 2 C -17 -10, -9 -17, 0 -17 C 9 -17, 17 -10, 17 2 L 5 2 L 6 12 L -6 12 L -5 2 Z"
            fill="#ecdfc8"
            stroke="#b3946a"
            strokeWidth="1.5"
          />
          <path d="M -17 2 C -17 -10, -9 -17, 0 -17 C 9 -17, 17 -10, 17 2 L 12 2 C 12 -6, 6 -12, 0 -12 C -6 -12, -12 -6, -12 2 Z" fill="#d8c3a2" opacity="0.8" />
          <path d="M -9 2 L -8 -6 M -3 2 L -3 -8 M 3 2 L 3 -8 M 9 2 L 8 -6" stroke="#c9a877" strokeWidth="1.2" opacity="0.8" />
        </g>
      </defs>

      {/* ---------- שלב 1ב: הבצק המשוטח (בסיס הפיצה) ----------
          עטיפת translate סטטית: (0,0) המקומי של הקבוצה המונפשת = מרכז הפיצה */}
      <g transform="translate(320 320)">
      <g data-dough-disc style={HIDDEN}>
      <g transform="translate(-320 -320)">
        <ellipse cx="320" cy="348" rx="300" ry="280" fill="url(#ss-shadow-grad)" />
        <circle cx="320" cy="320" r="288" fill="url(#ss-rawdough-grad)" filter="url(#ss-edge-crust)" />
        {/* שפה תפוחה */}
        <circle cx="320" cy="320" r="252" fill="none" stroke="#c39a5f" strokeWidth="22" opacity="0.45" filter="url(#ss-blur-md)" />
        <circle cx="320" cy="320" r="238" fill="none" stroke="#a97e46" strokeWidth="10" opacity="0.4" filter="url(#ss-blur-md)" />
        {/* גומות אצבעות בבצק */}
        <g filter="url(#ss-blur-sm)">
          {DIMPLES.map((d, i) => (
            <ellipse key={i} cx={d.x} cy={d.y} rx={d.rx} ry={d.ry} fill="#c19a60" opacity="0.5" />
          ))}
        </g>

        {/* ---- שכבת האפייה של הקראסט (נחשפת בתוך התנור) ---- */}
        <g data-bake style={HIDDEN}>
          <circle cx="320" cy="320" r="288" fill="url(#ss-crust-grad)" filter="url(#ss-edge-crust)" />
          <g filter="url(#ss-blur-sm)">
            {CHAR_SPOTS.map(([cx, cy, rx, ry, rot, o], i) => (
              <ellipse
                key={i}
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
          <circle cx="320" cy="320" r="282" fill="none" stroke="#7a3f12" strokeWidth="14" opacity="0.4" filter="url(#ss-blur-md)" />
          <circle cx="320" cy="320" r="252" fill="none" stroke="#f3c078" strokeWidth="10" opacity="0.35" filter="url(#ss-blur-md)" />
          <circle cx="320" cy="320" r="238" fill="none" stroke="#6e3c12" strokeWidth="14" opacity="0.5" filter="url(#ss-blur-md)" />
        </g>
      </g>
      </g>
      </g>

      {/* ---------- שלב 2: הרוטב ---------- */}
      <g transform="translate(320 320)">
      <g data-sauce style={HIDDEN}>
      <g transform="translate(-320 -320)">
        <circle cx="320" cy="320" r="232" fill="url(#ss-sauce-grad)" filter="url(#ss-edge-sauce)" />
        <g filter="url(#ss-blur-md)">
          <ellipse cx="255" cy="270" rx="52" ry="36" fill="#a12c1d" opacity="0.5" />
          <ellipse cx="395" cy="390" rx="58" ry="40" fill="#a12c1d" opacity="0.45" />
          <ellipse cx="350" cy="230" rx="34" ry="24" fill="#e06443" opacity="0.4" />
        </g>
        <path
          data-swirl
          d={SPIRAL_PATH}
          fill="none"
          stroke="#e06a4a"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />
      </g>
      </g>
      </g>

      {/* ---------- שלב 3: פתיתי מוצרלה ---------- */}
      <g data-shreds>
        {SHREDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y})`}>
            <g data-shred style={HIDDEN} transform={`rotate(${s.rot})`}>
              <rect
                x={-s.len / 2}
                y={-4}
                width={s.len}
                height={8}
                rx={4}
                fill={i % 3 === 0 ? "#f9efd6" : "#f4e6c3"}
                stroke="#dfc08a"
                strokeWidth="1"
              />
            </g>
          </g>
        ))}
      </g>

      {/* ---------- שלב 3ב: הגבינה הנמסה ---------- */}
      <g transform="translate(320 320)">
      <g data-cheese-melt style={HIDDEN}>
      <g transform="translate(-320 -320)">
        <circle cx="320" cy="320" r="214" fill="url(#ss-cheese-grad)" filter="url(#ss-edge-cheese)" />
        <g filter="url(#ss-blur-md)">
          {CHEESE_POOLS.map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#fbe4a4" opacity="0.55" />
          ))}
        </g>
      </g>
      </g>
      </g>

      {/* ---- הזהבה ובועות אפייה על הגבינה (נחשף בתנור) ---- */}
      <g data-bake style={HIDDEN}>
        <g filter="url(#ss-blur-sm)">
          {CHEESE_BROWNING.map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#b5761f" opacity="0.7" />
          ))}
        </g>
        <ellipse
          cx="252"
          cy="232"
          rx="165"
          ry="120"
          fill="url(#ss-sheen-grad)"
          transform="rotate(-22 252 232)"
        />
      </g>

      {/* ---------- שלב 4: תוספות מהשוק ----------
          visibility:hidden עד תחילת השלב: filter על קבוצה שכל ילדיה שקופים
          מייצר ארטיפקט רסטריזציה (ריבוע שחור) ברינדור תוכנה של Chrome */}
      <g data-toppings filter="url(#ss-topping-shadow)" style={{ visibility: "hidden" }}>
        {TOPPINGS.map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${t.y})`}>
            <g data-topping style={HIDDEN} transform={`rotate(${t.rot})`}>
              <use
                href={`#ss-${TOPPING_TYPES[i] === "basil" ? "basil-leaf" : TOPPING_TYPES[i]}`}
                transform={`scale(${(t.s * TOPPING_SCALE[TOPPING_TYPES[i]]).toFixed(2)})`}
              />
            </g>
          </g>
        ))}
      </g>

      {/* ---------- שלב 6: קווי חיתוך למשולשים ---------- */}
      <g>
        {[0, 45, 90, 135].map((a) => (
          <line
            key={a}
            data-slice-line
            x1="320"
            y1="76"
            x2="320"
            y2="564"
            stroke="#5b2f10"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={HIDDEN}
            transform={`rotate(${a} 320 320)`}
          />
        ))}
      </g>

      {/* ---------- שלב 1א: כדור הבצק (ציר המעיכה: בסיס הכדור) ---------- */}
      <g transform="translate(320 468)">
      <g data-dough-ball>
      <g transform="translate(-320 -468)">
        <ellipse cx="320" cy="466" rx="160" ry="32" fill="url(#ss-shadow-grad)" />
        <circle cx="320" cy="350" r="118" fill="url(#ss-doughball-grad)" filter="url(#ss-edge-sauce)" />
        {/* קפלי בצק */}
        <path d="M 258 300 C 290 282, 340 280, 376 296" fill="none" stroke="#b98f5c" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        <path d="M 248 356 C 274 342, 300 340, 318 348" fill="none" stroke="#b98f5c" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
        <path d="M 330 396 C 356 388, 380 374, 392 356" fill="none" stroke="#a87e4d" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
        {/* הבהוב אור */}
        <ellipse cx="282" cy="300" rx="52" ry="34" fill="#ffffff" opacity="0.2" transform="rotate(-24 282 300)" filter="url(#ss-blur-sm)" />
        {/* אבקת קמח */}
        <circle cx="268" cy="330" r="3" fill="#fff7e6" opacity="0.5" />
        <circle cx="352" cy="308" r="2.4" fill="#fff7e6" opacity="0.45" />
        <circle cx="316" cy="282" r="2" fill="#fff7e6" opacity="0.5" />
        <circle cx="366" cy="368" r="2.6" fill="#fff7e6" opacity="0.4" />
        <circle cx="290" cy="392" r="2.2" fill="#fff7e6" opacity="0.45" />
      </g>
      </g>
      </g>

      {/* ענן קמח בעת ההשטחה */}
      <g transform="translate(320 320)">
      <g data-flour style={HIDDEN}>
      <g transform="translate(-320 -320)" filter="url(#ss-blur-md)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle
            key={a}
            cx={320 + Math.round(Math.cos((a * Math.PI) / 180) * 252)}
            cy={320 + Math.round(Math.sin((a * Math.PI) / 180) * 252)}
            r="26"
            fill="#f3ead8"
          />
        ))}
      </g>
      </g>
      </g>

      {/* ---------- שלב 2א: המצקת (ציר ההטיה: מרכז הקערה) ---------- */}
      <g transform="translate(385 120)">
      <g data-ladle style={HIDDEN_VIS}>
      <g transform="translate(-385 -120)">
        {/* ידית */}
        <path d="M 398 106 L 560 14" stroke="url(#ss-steel-grad)" strokeWidth="15" strokeLinecap="round" />
        <path d="M 402 100 L 556 13" stroke="#9b948a" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <circle cx="561" cy="13" r="10" fill="#57524c" stroke="#37332f" strokeWidth="2" />
        {/* קערת המצקת */}
        <ellipse cx="385" cy="122" rx="54" ry="36" fill="url(#ss-steel-grad)" stroke="#2c2926" strokeWidth="2.5" />
        <ellipse cx="385" cy="112" rx="44" ry="24" fill="#2e2b28" />
        <ellipse cx="385" cy="110" rx="40" ry="20" fill="#b23325" />
        <ellipse cx="374" cy="104" rx="16" ry="7" fill="#d95a40" opacity="0.7" />
        <path d="M 336 100 A 52 34 0 0 1 372 88" stroke="#c4bdb2" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
      </g>
      </g>
      </g>

      {/* זרם הרוטב הנשפך (ציר המתיחה: פיית המצקת) */}
      <g transform="translate(344 148)">
      <g data-stream style={HIDDEN}>
      <g transform="translate(-344 -148)">
        <path d="M 344 146 L 362 152 L 330 322 L 314 318 Z" fill="#b23325" />
      </g>
      </g>
      </g>
    </svg>
  );
}

/* ===========================================================================
   תנור האבן — שתי שכבות SVG (viewBox 480x640):
   Back = חלל פנימי, זוהר גחלים, בולי עץ ולהבות (מאחורי הפיצה)
   Front = כיפת האבן עם פתח חתוך, אדן וגיצים (מעל הפיצה)
=========================================================================== */
function OvenBackSVG() {
  return (
    <svg viewBox="0 0 480 640" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="ssb-mouth-grad" cx="50%" cy="88%" r="85%">
          <stop offset="0%" stopColor="#ffb46b" />
          <stop offset="34%" stopColor="#e8590c" />
          <stop offset="68%" stopColor="#7a2d08" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#7a2d08" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ssb-flame-grad" cx="50%" cy="80%" r="80%">
          <stop offset="0%" stopColor="#ffdf9e" />
          <stop offset="45%" stopColor="#ffb46b" />
          <stop offset="100%" stopColor="#e8590c" />
        </radialGradient>
        <filter id="ssb-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* החלל הפנימי הכהה — מעט רחב מהפתח שבחזית (מכסה את שולי הטורבולנציה) */}
      <path d="M100 640 L100 350 Q100 200 240 200 Q380 200 380 350 L380 640 Z" fill="#0c0705" />

      {/* זוהר הגחלים בעומק */}
      <ellipse data-mouth-glow cx="240" cy="562" rx="122" ry="156" fill="url(#ssb-mouth-grad)" opacity="0.35" />

      {/* בולי עץ ולהבות על רצפת התנור */}
      <g>
        <rect x="168" y="592" width="132" height="15" rx="7.5" fill="#4a2c14" />
        <rect x="196" y="580" width="110" height="13" rx="6.5" fill="#3a2210" />
        <path d="M212 592 C 200 576, 204 552, 214 538 C 222 552, 226 570, 212 592 Z" fill="url(#ssb-flame-grad)" opacity="0.9" filter="url(#ssb-blur)" />
        <path d="M244 590 C 230 568, 236 536, 250 518 C 262 540, 264 566, 244 590 Z" fill="url(#ssb-flame-grad)" opacity="0.85" filter="url(#ssb-blur)" />
        <path d="M276 592 C 268 578, 270 560, 280 548 C 288 560, 290 578, 276 592 Z" fill="url(#ssb-flame-grad)" opacity="0.9" filter="url(#ssb-blur)" />
      </g>
    </svg>
  );
}

function OvenFrontSVG() {
  return (
    <svg viewBox="0 0 480 640" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ssf-stone-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5f5245" />
          <stop offset="55%" stopColor="#4a3f35" />
          <stop offset="100%" stopColor="#332b24" />
        </linearGradient>
        <filter id="ssf-edge" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" />
        </filter>
      </defs>

      {/* כיפת האבן עם הפתח חתוך (evenodd ⇐ חור אמיתי, רואים את העומק והפיצה) */}
      <g filter="url(#ssf-edge)">
        <path
          fillRule="evenodd"
          d="M28 640 L28 300 Q28 96 240 96 Q452 96 452 300 L452 640 Z M118 640 L118 350 Q118 218 240 218 Q362 218 362 350 L362 640 Z"
          fill="url(#ssf-stone-grad)"
        />
      </g>

      {/* אבני הקשת (voussoirs) */}
      <g stroke="#292219" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        {OVEN_SEAMS.map((s, i) => (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
        ))}
      </g>
      {/* תפרי אבן אופקיים בדפנות */}
      <g stroke="#292219" strokeWidth="4" opacity="0.4" strokeLinecap="round">
        <path d="M32 430 L114 428" fill="none" />
        <path d="M30 520 L112 522" fill="none" />
        <path d="M366 428 L448 430" fill="none" />
        <path d="M368 522 L450 520" fill="none" />
      </g>

      {/* שפת הקשת */}
      <path
        d="M118 640 L118 350 Q118 218 240 218 Q362 218 362 350 L362 640"
        fill="none"
        stroke="#6b5b4a"
        strokeWidth="9"
        opacity="0.6"
      />

      {/* גיצים — מרצדים לפני הפיצה */}
      {SPARKS.map((s, i) => (
        <circle
          key={i}
          data-spark
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill={i % 2 === 0 ? "#ffb46b" : "#ff7a2f"}
          style={HIDDEN}
        />
      ))}

      {/* אדן תחתון */}
      <rect x="96" y="614" width="288" height="26" rx="6" fill="#3f362d" stroke="#292219" strokeWidth="2" />
    </svg>
  );
}
