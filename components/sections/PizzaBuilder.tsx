"use client";

/**
 * M3 — בונה הפיצה האינטראקטיבי (לב האתר).
 *
 * - פיצה פרוצדורלית גדולה (BuildablePizzaSVG, ids עם pb-) + פאנל תוספות לצידה
 *   (מובייל: הפיצה למעלה, צ'יפים בגלילה אופקית מתחת).
 * - לחיצה על תוספת ⇐ 6–10 מופעים נופלים על הפיצה ב־GSAP (פיזור דטרמיניסטי,
 *   רוטציה קלה, קפיצת נחיתה); הסרה ⇐ עפים חזרה למעלה החוצה.
 * - בחירת גודל משנה סקייל ומחיר; מחיר חי עם מונה (tween על proxy + כתיבת DOM).
 * - "הוסף לסל" ⇐ מיני־פיצה עפה במסלול קשתי אל אייקון העגלה בכותרת, הפריט
 *   נכנס ל־store (מזהה לפי גודל+תוספות ⇐ שילובים זהים מתמזגים) והבונה מתאפס רך.
 * - prefers-reduced-motion: בלי נפילות/תעופה — שינויי מצב מיידיים.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import BuildablePizzaSVG from "@/components/builder/BuildablePizzaSVG";
import {
  SCATTERS,
  TOPPINGS,
  ToppingGlyph,
  ToppingIcon,
  type ToppingId,
} from "@/components/builder/toppings";
import MiniPizzaSVG from "@/components/MiniPizzaSVG";
import { useCartStore, type PizzaSize } from "@/store/cart";

/* useLayoutEffect מזהיר ב־SSR — מחליפים ל־useEffect בשרת */
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface SizeDef {
  id: PizzaSize;
  label: string;
  price: number;
  scale: number;
}

const SIZES: SizeDef[] = [
  { id: "personal", label: "אישית", price: 32, scale: 0.82 },
  { id: "L", label: "משפחתית L", price: 45, scale: 1 },
  { id: "XL", label: "ענקית XL", price: 58, scale: 1.14 },
];

const SIZE_BY_ID = Object.fromEntries(SIZES.map((s) => [s.id, s])) as Record<
  PizzaSize,
  SizeDef
>;

const DEFAULT_SIZE: PizzaSize = "L";

export default function PizzaBuilder() {
  const addItem = useCartStore((s) => s.addItem);

  const [size, setSize] = useState<PizzaSize>(DEFAULT_SIZE);
  const [selected, setSelected] = useState<ReadonlySet<ToppingId>>(
    () => new Set()
  );
  const [flying, setFlying] = useState(false);

  const pizzaWrapRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const priceProxyRef = useRef<{ v: number } | null>(null);
  const prevSelectedRef = useRef<ReadonlySet<ToppingId>>(new Set());

  const selectedList = TOPPINGS.filter((t) => selected.has(t.id));
  const price =
    SIZE_BY_ID[size].price + selectedList.reduce((sum, t) => sum + t.price, 0);

  /* ------------------------------------------------------------------ */
  /* תוספות: נפילה פנימה / תעופה החוצה                                    */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const prev = prevSelectedRef.current;
    prevSelectedRef.current = selected;
    const root = pizzaWrapRef.current;
    if (!root) return;
    const reduced = prefersReducedMotion();

    for (const { id } of TOPPINGS) {
      const wasOn = prev.has(id);
      const isOn = selected.has(id);
      if (wasOn === isOn) continue;

      const group = root.querySelector<SVGGElement>(`[data-pb-group="${id}"]`);
      if (!group) continue;
      const els = Array.from(
        group.querySelectorAll<SVGGElement>("[data-pb-fall]")
      );
      gsap.killTweensOf(els);

      const fallFrom = (_i: number, el: Element) =>
        -Number((el as SVGGElement).dataset.fallFrom);
      const spinOf = (_i: number, el: Element) =>
        Number((el as SVGGElement).dataset.spin);

      if (isOn) {
        gsap.set(group, { visibility: "visible" });
        if (reduced) {
          gsap.set(els, { y: 0, rotation: 0 });
          continue;
        }
        /* נפילה מלמעלה (מחוץ ל־viewBox ⇐ נחתך) + קפיצת נחיתה קטנה */
        gsap.set(els, { y: fallFrom, rotation: spinOf });
        gsap.to(els, {
          keyframes: [
            { y: 0, rotation: 0, duration: 0.5, ease: "power2.in" },
            { y: -13, duration: 0.13, ease: "power1.out" },
            { y: 0, duration: 0.13, ease: "power1.in" },
          ],
          stagger: 0.055,
        });
      } else if (reduced) {
        gsap.set(group, { visibility: "hidden" });
      } else {
        /* תעופה החוצה כלפי מעלה */
        gsap.to(els, {
          y: fallFrom,
          rotation: spinOf,
          duration: 0.42,
          ease: "power2.in",
          stagger: 0.03,
          onComplete: () => gsap.set(group, { visibility: "hidden" }),
        });
      }
    }
  }, [selected]);

  /* ------------------------------------------------------------------ */
  /* גודל: אנימציית סקייל של הפיצה                                        */
  /* ------------------------------------------------------------------ */
  const firstSizeRunRef = useRef(true);
  useEffect(() => {
    const el = pizzaWrapRef.current;
    if (!el) return;
    const scale = SIZE_BY_ID[size].scale;
    if (firstSizeRunRef.current) {
      firstSizeRunRef.current = false;
      if (scale !== 1) gsap.set(el, { scale });
      return;
    }
    if (prefersReducedMotion()) {
      gsap.set(el, { scale });
    } else {
      gsap.to(el, {
        scale,
        duration: 0.5,
        ease: "back.out(1.6)",
        overwrite: "auto",
      });
    }
  }, [size]);

  /* ------------------------------------------------------------------ */
  /* מחיר חי: מונה — tween על proxy וכתיבה ישירה ל־DOM                    */
  /* ------------------------------------------------------------------ */
  useIsoLayoutEffect(() => {
    const el = priceRef.current;
    if (!el) return;
    if (priceProxyRef.current === null) {
      priceProxyRef.current = { v: price };
      return;
    }
    const proxy = priceProxyRef.current;
    if (proxy.v === price) return;
    if (prefersReducedMotion()) {
      proxy.v = price;
      el.textContent = String(price);
      return;
    }
    /* React כבר כתב את המחיר הסופי — מחזירים לערך המונפש לפני ה־paint */
    el.textContent = String(Math.round(proxy.v));
    gsap.to(proxy, {
      v: price,
      duration: 0.55,
      ease: "power2.out",
      overwrite: true,
      onUpdate: () => {
        el.textContent = String(Math.round(proxy.v));
      },
    });
  }, [price]);

  /* ------------------------------------------------------------------ */
  /* הוספה לסל + תעופת התמבנייל לעגלה                                     */
  /* ------------------------------------------------------------------ */
  const softReset = () => setSelected(new Set());

  const handleAdd = () => {
    if (flying) return;

    const item = {
      id: `custom|${size}|${selectedList.map((t) => t.id).join("+") || "plain"}`,
      name: "פיצה בהרכבה אישית",
      size,
      toppings: selectedList.map((t) => t.name),
      price,
    };

    const cartBtn = document.querySelector<HTMLElement>("[data-cart-button]");
    const pizzaEl = pizzaWrapRef.current;
    const flyEl = flyRef.current;

    if (prefersReducedMotion() || !cartBtn || !pizzaEl || !flyEl) {
      addItem(item);
      softReset();
      return;
    }

    setFlying(true);
    const from = pizzaEl.getBoundingClientRect();
    const to = cartBtn.getBoundingClientRect();
    const startX = from.left + from.width / 2 - 32;
    const startY = from.top + from.height / 2 - 32;
    const endX = to.left + to.width / 2 - 32;
    const endY = to.top + to.height / 2 - 32;

    gsap.set(flyEl, {
      x: startX,
      y: startY,
      scale: 1,
      opacity: 1,
      display: "block",
    });

    /* מסלול קשתי: x מתקדם ביחס אחיד, y קודם עולה ואז צולל אל העגלה */
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(flyEl, { display: "none" });
          addItem(item);
          setFlying(false);
          softReset();
        },
      })
      .to(flyEl, { x: endX, duration: 0.8, ease: "power1.inOut" }, 0)
      .to(flyEl, { y: startY - 140, duration: 0.34, ease: "power2.out" }, 0)
      .to(flyEl, { y: endY, duration: 0.46, ease: "power2.in" }, 0.34)
      .to(flyEl, { scale: 0.22, duration: 0.8, ease: "power1.in" }, 0)
      .to(flyEl, { opacity: 0, duration: 0.12, ease: "none" }, 0.7);
  };

  const toggleTopping = (id: ToppingId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  /* ------------------------------------------------------------------ */

  return (
    <section
      id="builder"
      className="relative overflow-x-clip border-t border-line/40 py-28 sm:py-36"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-medium tracking-widest text-ember">
            עכשיו תורך
          </p>
          <h2 className="mt-3 font-display text-5xl font-bold text-cream sm:text-7xl">
            בנה את הפיצה שלך
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">
            בחרו גודל, הקליקו על תוספות וצפו בהן נוחתות על הפיצה — המחיר מתעדכן
            חי, ומשם ישר לסל.
          </p>
        </div>

        {/* grid-cols-1 (= minmax(0,1fr)) חיוני: בלי זה שורת הצ'יפים הגלילה
            מנפחת את עמודת ה־auto מעבר לרוחב המסך במובייל (RTL ⇐ הפיצה נדחפת שמאלה) */}
        <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          {/* ---------------- הפיצה הנבנית ---------------- */}
          <div className="relative">
            {/* זוהר תנור עדין מאחורי הפיצה */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 55% 55% at 50% 55%, rgba(232,89,12,0.13), transparent 70%)",
              }}
            />
            <div
              ref={pizzaWrapRef}
              className="mx-auto aspect-square w-[min(86vw,420px)] will-change-transform lg:w-[min(42vw,560px)]"
            >
              <BuildablePizzaSVG className="h-full w-full">
                {TOPPINGS.map((t) => (
                  <g
                    key={t.id}
                    data-pb-group={t.id}
                    filter="url(#pb-topping-shadow)"
                    visibility="hidden"
                  >
                    {SCATTERS[t.id].map((s, i) => (
                      <g key={i} transform={`translate(${s.x} ${s.y})`}>
                        <g
                          data-pb-fall
                          data-fall-from={s.y + 340}
                          data-spin={s.spin}
                        >
                          <g
                            transform={`rotate(${s.rot}) scale(${(
                              s.s * t.pizzaScale
                            ).toFixed(2)})`}
                          >
                            <ToppingGlyph type={t.id} />
                          </g>
                        </g>
                      </g>
                    ))}
                  </g>
                ))}
              </BuildablePizzaSVG>
            </div>
          </div>

          {/* ---------------- פאנל הבחירה ---------------- */}
          <div>
            {/* גודל */}
            <fieldset>
              <legend className="text-sm font-medium tracking-wide text-muted">
                גודל
              </legend>
              <div className="mt-3 flex rounded-full border border-line bg-surface p-1">
                {SIZES.map((s) => {
                  const active = size === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      data-size={s.id}
                      onClick={() => setSize(s.id)}
                      className={`flex-1 rounded-full px-2 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-ember text-cream"
                          : "text-muted hover:text-cream"
                      }`}
                    >
                      <span className="block leading-tight">{s.label}</span>
                      <span
                        className={`block text-xs leading-tight ${
                          active ? "text-cream" : "text-muted/80"
                        }`}
                      >
                        ₪{s.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* תוספות */}
            <div className="mt-8">
              <p className="text-sm font-medium tracking-wide text-muted">
                תוספות
              </p>
              <div className="-mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0">
                {TOPPINGS.map((t) => {
                  const on = selected.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-topping={t.id}
                      aria-pressed={on}
                      onClick={() => toggleTopping(t.id)}
                      className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-start transition-colors ${
                        on
                          ? "border-ember bg-ember/10"
                          : "border-line bg-surface hover:border-muted/50"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                          on ? "bg-ember/15" : "bg-surface-raised"
                        }`}
                      >
                        <ToppingIcon type={t.id} className="h-8 w-8" />
                      </span>
                      <span className="whitespace-nowrap">
                        <span
                          className={`block text-sm font-medium ${
                            on ? "text-cream" : "text-cream/85"
                          }`}
                        >
                          {t.name}
                        </span>
                        <span
                          className={`block text-xs ${
                            on ? "text-ember-bright" : "text-muted"
                          }`}
                        >
                          ₪{t.price}+
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* מחיר + הוספה לסל */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-line/60 pt-6">
              <div>
                <span className="block text-sm text-muted">סה&quot;כ</span>
                <span
                  aria-hidden="true"
                  className="font-display text-6xl font-bold leading-none text-cream"
                >
                  <span className="align-top text-3xl text-ember-bright">
                    ₪
                  </span>
                  <span ref={priceRef} data-pb-price>
                    {price}
                  </span>
                </span>
                <span aria-live="polite" className="sr-only">
                  סה&quot;כ {price} שקלים
                </span>
              </div>
              <button
                type="button"
                data-pb-add
                onClick={handleAdd}
                disabled={flying}
                className="rounded-full bg-ember px-9 py-4 text-lg font-bold text-cream shadow-[0_0_35px_rgba(232,89,12,0.3)] transition hover:bg-ember-bright hover:shadow-[0_0_50px_rgba(255,122,47,0.4)] active:scale-[0.97] disabled:opacity-70"
              >
                הוסף לסל
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* התמבנייל שעף לעגלה */}
      <div
        ref={flyRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[80] hidden h-16 w-16"
      >
        <MiniPizzaSVG
          toppingTypes={selectedList.map((t) => t.id)}
          className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
        />
      </div>
    </section>
  );
}
