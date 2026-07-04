"use client";

/**
 * M3 — "תפריט מיוחדים": 4 פיצות חתומות.
 *
 * הצילומים (16:9) יגיעו ל־/img/menu/*.webp — עד אז כל כרטיס מציג fallback
 * אלגנטי (פאנל כהה, מסגרת ember דקה, מיני־פיצה פרוצדורלית + שם), ומבצע
 * crossfade לתמונה ברגע שהקובץ קיים (onLoad); onError משאיר את ה־fallback.
 *
 * כניסת הכרטיסים ב־stagger עם ScrollTrigger (once); בוטלת ב־reduced motion.
 */

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MiniPizzaSVG from "@/components/MiniPizzaSVG";
import type { ToppingId } from "@/components/builder/toppings";
import { useCartStore } from "@/store/cart";

gsap.registerPlugin(ScrollTrigger);

/**
 * basePath של הפריסה הסטטית. next מקדים אותו אוטומטית ל־next/image, <Link>
 * ו־next/font, אבל לא ל־<img src> גולמי — ולכן מקדימים ידנית את צילומי התפריט.
 */
const BP = "/la-forno-pizza";

interface MenuPizza {
  key: string;
  img: string;
  /** טקסט אלטרנטיבי תיאורי (עברית) לצילום */
  imgAlt: string;
  name: string;
  desc: string;
  price: number;
  /** לתצוגת ה־fallback הפרוצדורלית */
  toppingTypes: ToppingId[];
  /** לסיכום הפריט בעגלה */
  toppingNames: string[];
}

const MENU_ITEMS: MenuPizza[] = [
  {
    key: "margherita",
    img: "/img/menu/margherita.webp",
    imgAlt: "פיצה מרגריטה על אבן כהה — מוצרלה טרייה ועלי בזיליקום",
    name: "מרגריטה",
    desc: "סן מרצאנו, מוצרלה טרייה ובזיליקום מהגינה — הקלאסיקה במיטבה.",
    price: 45,
    toppingTypes: ["basil"],
    toppingNames: ["מוצרלה טרייה", "בזיליקום"],
  },
  {
    key: "pepperoni",
    img: "/img/menu/pepperoni.webp",
    imgAlt: "פיצת פפרוני חריפה על אבן כהה — פפרוני פריך וטבעות צ'ילי",
    name: "פפרוני חריפה",
    desc: "פפרוני פריך, טבעות צ'ילי וטפטוף דבש חריף — נשיכה עם בעיטה.",
    price: 52,
    toppingTypes: ["pepperoni", "chili"],
    toppingNames: ["פפרוני", "פלפל חריף", "דבש חריף"],
  },
  {
    key: "mushroom",
    img: "/img/menu/mushroom.webp",
    imgAlt: "פיצת פטריות וכמהין על אבן כהה — פטריות מהשוק ופרמזן מיושן",
    name: "פטריות וכמהין",
    desc: "פטריות מהשוק, שמן כמהין ופרמזן מיושן — יערית, עמוקה, ממכרת.",
    price: 56,
    toppingTypes: ["mushrooms"],
    toppingNames: ["פטריות", "שמן כמהין", "פרמזן"],
  },
  {
    key: "veggie",
    img: "/img/menu/veggie.webp",
    imgAlt: "פיצת ירקות מהשוק על אבן כהה — עגבניות שרי, בצל סגול וזיתים",
    name: "ירקות מהשוק",
    desc: "עגבניות שרי, בצל סגול, זיתים ותירס — כל מה שהיה טרי הבוקר.",
    price: 49,
    toppingTypes: ["tomatoes", "onion", "olives", "corn"],
    toppingNames: ["עגבניות שרי", "בצל סגול", "זיתים", "תירס"],
  },
];

function MenuCard({ item }: { item: MenuPizza }) {
  const addItem = useCartStore((s) => s.addItem);
  const [imgState, setImgState] = useState<"pending" | "ok" | "failed">(
    "pending"
  );

  const quickAdd = () => {
    addItem({
      id: `menu|${item.key}|L`,
      name: item.name,
      size: "L",
      toppings: item.toppingNames,
      price: item.price,
    });
  };

  return (
    <article
      data-menu-card
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-ember/50"
    >
      {/* מדיה 16:9 — fallback פרוצדורלי עם crossfade לתמונה אמיתית */}
      <div className="relative aspect-video overflow-hidden">
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-t-3xl border border-ember/40 bg-surface-raised transition-opacity duration-700 ${
            imgState === "ok" ? "opacity-0" : "opacity-100"
          }`}
        >
          <MiniPizzaSVG
            toppingTypes={item.toppingTypes}
            className="w-24 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="font-display text-2xl text-muted">{item.name}</span>
        </div>
        {imgState !== "failed" && (
          // eslint-disable-next-line @next/next/no-img-element -- הקבצים עוד לא קיימים; נדרש onError ל־fallback
          <img
            src={`${BP}${item.img}`}
            alt={item.imgAlt}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgState("ok")}
            onError={() => setImgState("failed")}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none ${
              imgState === "ok" ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-3xl font-bold text-cream">
            {item.name}
          </h3>
          <span className="shrink-0 font-display text-2xl font-bold text-ember-bright">
            ₪{item.price}
          </span>
        </div>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
          {item.desc}
        </p>
        <button
          type="button"
          data-menu-add={item.key}
          onClick={quickAdd}
          aria-label={`הוספת ${item.name} (משפחתית L) לסל`}
          className="mt-4 w-full rounded-full border border-ember/60 py-2.5 text-sm font-bold text-ember-bright transition hover:bg-ember hover:text-cream active:scale-[0.97] motion-reduce:transition-none"
        >
          הוסף לסל
        </button>
      </div>
    </article>
  );
}

export default function Menu() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(section.querySelectorAll("[data-menu-card]"), {
        y: 48,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="relative border-t border-line/40 bg-surface/50 py-28 sm:py-36"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-medium tracking-widest text-ember">
            החתומות שלנו
          </p>
          <h2 className="mt-3 font-display text-5xl font-bold text-cream sm:text-7xl">
            תפריט מיוחדים
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">
            ארבע פיצות שאנחנו גאים בהן במיוחד — הוספה מהירה לסל בקליק, כולן
            במידה משפחתית L.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MENU_ITEMS.map((item) => (
            <MenuCard key={item.key} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
