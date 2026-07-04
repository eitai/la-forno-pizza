"use client";

/**
 * M3 — עגלת הקניות כ־Drawer צדדי.
 *
 * נפתח מהצד ה"סופי" הוויזואלי (ב־RTL: שמאל — לצד אייקון העגלה בכותרת),
 * עם backdrop מטושטש. פריטים עם שם/גודל/תוספות/כמות/מחיר שורה, סה"כ עם
 * מונה (tween על proxy), וכפתור "לתשלום" (M4). מצב ריק: איור קופסה ריקה.
 *
 * מעברי הפתיחה/סגירה הם CSS transitions על transform/opacity בלבד;
 * prefers-reduced-motion מבטל אותם (motion-reduce:transition-none).
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  selectCartCount,
  selectCartTotal,
  useCartStore,
  type PizzaSize,
} from "@/store/cart";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const SIZE_LABELS: Record<PizzaSize, string> = {
  personal: "אישית",
  L: "משפחתית L",
  XL: "ענקית XL",
};

/* קופסת פיצה פתוחה וריקה — איור למצב הריק */
function EmptyBoxSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden="true">
      {/* מכסה פתוח */}
      <path
        d="M 42 62 L 158 62 L 144 10 L 56 10 Z"
        fill="#262019"
        stroke="#372c22"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M 50 56 L 150 56 L 139 17 L 61 17 Z"
        fill="#1c1714"
        stroke="#372c22"
        strokeWidth="1"
      />
      {/* כתם שמן געגוע על המכסה */}
      <ellipse cx="100" cy="38" rx="17" ry="10" fill="#e8590c" opacity="0.1" />
      <text
        x="100"
        y="43"
        textAnchor="middle"
        fill="#b3a695"
        fontSize="13"
        fontWeight="bold"
        opacity="0.85"
        style={{ fontFamily: "var(--font-display), sans-serif" }}
      >
        לה פורנו.
      </text>
      {/* בסיס הקופסה */}
      <path
        d="M 42 62 L 158 62 L 170 128 L 30 128 Z"
        fill="#262019"
        stroke="#372c22"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M 50 68 L 150 68 L 160 121 L 40 121 Z"
        fill="#1c1714"
      />
      {/* המקום שבו הפיצה הייתה אמורה להיות */}
      <ellipse
        cx="100"
        cy="95"
        rx="44"
        ry="20"
        fill="none"
        stroke="#4a3b2c"
        strokeWidth="1.6"
        strokeDasharray="6 5"
      />
      {/* פירורים */}
      <circle cx="74" cy="102" r="1.8" fill="#8a6a3c" />
      <circle cx="126" cy="88" r="1.5" fill="#8a6a3c" />
      <circle cx="110" cy="105" r="1.3" fill="#6e5630" />
      <circle cx="88" cy="86" r="1.2" fill="#6e5630" />
      <path d="M 118 99 l 3.4 1 l -2.4 2.4 Z" fill="#8a6a3c" />
    </svg>
  );
}

export default function CartDrawer() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const totalProxyRef = useRef<{ v: number } | null>(null);

  /* Escape סוגר + פוקוס על כפתור הסגירה בפתיחה */
  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  /* סה"כ עם מונה — tween על proxy וכתיבה ישירה ל־DOM */
  useIsoLayoutEffect(() => {
    if (totalProxyRef.current === null) {
      totalProxyRef.current = { v: total };
      return;
    }
    const proxy = totalProxyRef.current;
    if (proxy.v === total) return;
    const el = totalRef.current;
    if (
      !el ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      proxy.v = total;
      if (el) el.textContent = String(total);
      return;
    }
    el.textContent = String(Math.round(proxy.v));
    gsap.to(proxy, {
      v: total,
      duration: 0.5,
      ease: "power2.out",
      overwrite: true,
      onUpdate: () => {
        el.textContent = String(Math.round(proxy.v));
      },
    });
  }, [total]);

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer — ב־RTL מחליק פנימה מצד שמאל (inline-end), לצד אייקון העגלה */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="עגלת הקניות"
        inert={!isOpen}
        data-lenis-prevent
        className={`fixed inset-y-0 end-0 z-[70] flex w-[min(26rem,92vw)] flex-col border-s border-line bg-surface shadow-[0_0_60px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
          isOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
        }`}
      >
        {/* כותרת ה־Drawer */}
        <div className="flex items-center justify-between border-b border-line/60 px-5 py-4">
          <div>
            <h2 className="font-display text-3xl font-bold leading-none text-cream">
              העגלה שלך
            </h2>
            <p className="mt-1 text-xs text-muted">
              {count === 0
                ? "אפס פריטים (בינתיים)"
                : count === 1
                  ? "פריט אחד"
                  : `${count} פריטים`}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            aria-label="סגירת העגלה"
            className="rounded-full border border-line/80 p-2 text-muted transition-colors hover:border-ember/60 hover:text-cream"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* תוכן */}
        {items.length === 0 ? (
          /* ---------- מצב ריק ---------- */
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <EmptyBoxSVG className="w-48" />
            <p className="text-lg font-medium text-cream">
              הסל ריק. זה מתקן בקלות 🙂
            </p>
            <a
              href="#builder"
              onClick={closeCart}
              className="rounded-full bg-ember px-7 py-3 text-sm font-bold text-cream transition hover:bg-ember-bright"
            >
              לבנות פיצה
            </a>
          </div>
        ) : (
          <>
            {/* ---------- רשימת פריטים ---------- */}
            <ul className="flex-1 divide-y divide-line/50 overflow-y-auto overscroll-contain px-5">
              {items.map((item) => (
                <li key={item.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-cream">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {SIZE_LABELS[item.size]}
                        {item.toppings.length > 0 && (
                          <> · {item.toppings.join(" · ")}</>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`הסרת ${item.name} מהעגלה`}
                      className="shrink-0 rounded-full p-1.5 text-muted/70 transition-colors hover:text-ember-bright"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                      </svg>
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {/* בקרי כמות */}
                    <div className="flex items-center rounded-full border border-line bg-surface-raised">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        aria-label={`הוספת יחידה של ${item.name}`}
                        className="px-3 py-1.5 text-cream transition-colors hover:text-ember-bright"
                      >
                        +
                      </button>
                      <span
                        aria-label={`כמות: ${item.qty}`}
                        className="min-w-6 text-center text-sm font-bold text-cream"
                      >
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        aria-label={`הפחתת יחידה של ${item.name}`}
                        className="px-3 py-1.5 text-cream transition-colors hover:text-ember-bright"
                      >
                        −
                      </button>
                    </div>
                    <span className="font-display text-2xl font-bold text-cream">
                      ₪{item.price * item.qty}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {/* ---------- סיכום ---------- */}
            <div className="border-t border-line/60 px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">סה&quot;כ לתשלום</span>
                <span
                  className="font-display text-4xl font-bold text-cream"
                  aria-label={`סה"כ ${total} שקלים`}
                >
                  <span className="text-2xl text-ember-bright">₪</span>
                  <span ref={totalRef} aria-hidden="true">
                    {total}
                  </span>
                </span>
              </div>
              {/* M4: ניווט לעמוד ה־Checkout (client-side כדי לשמר את ה־store) */}
              <button
                type="button"
                data-checkout
                onClick={() => {
                  closeCart();
                  router.push("/checkout");
                }}
                className="mt-4 w-full rounded-full bg-ember py-3.5 text-lg font-bold text-cream shadow-[0_0_30px_rgba(232,89,12,0.25)] transition hover:bg-ember-bright"
              >
                לתשלום
              </button>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-muted">תשלום במעמד המסירה</p>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-muted/80 underline-offset-2 transition-colors hover:text-ember-bright hover:underline"
                >
                  רוקן את הסל
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
