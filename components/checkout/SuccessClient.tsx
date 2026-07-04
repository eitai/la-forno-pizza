"use client";

/**
 * M4 — עמוד אישור ההזמנה.
 *
 * קורא את ההזמנה מ־localStorage (frontend-only, ראו lib/orders).
 * מספר הזמנה לא מוכר ⇐ fallback ידידותי + CTA הביתה.
 * בהיעדר backend, כפתור הוואטסאפ הוא ערוץ ה"שליחה" האמיתי — הטקסט שלו
 * כולל את מספר ההזמנה, הפריטים, הסה"כ ואופן הקבלה.
 * TODO: replace with real backend (API route + DB) when needed.
 */

import Link from "next/link";
import { getOrder, type StoredOrder } from "@/lib/orders";
import {
  buildWhatsAppLink,
  ETA_LABELS,
  METHOD_LABELS,
  SIZE_LABELS,
} from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import CheckoutShell from "@/components/checkout/CheckoutShell";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.35ZM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 7 2.9 9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.87-9.9 9.87Zm8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.47-8.41Z" />
    </svg>
  );
}

export default function SuccessClient({ orderNumber }: { orderNumber: string }) {
  /* localStorage זמין רק בדפדפן — קוראים רק אחרי hydration */
  const hydrated = useHydrated();
  const order: StoredOrder | null | "loading" = hydrated
    ? getOrder(orderNumber)
    : "loading";

  /* ---------- טעינה ---------- */
  if (order === "loading") {
    return (
      <CheckoutShell>
        <p className="py-20 text-center text-muted">רגע, מוציאים את ההזמנה מהתנור…</p>
      </CheckoutShell>
    );
  }

  /* ---------- מספר הזמנה לא מוכר ---------- */
  if (order === null) {
    return (
      <CheckoutShell>
        <div className="mx-auto max-w-xl py-16 text-center">
          <p className="font-display text-7xl" aria-hidden="true">
            🔍
          </p>
          <h1 className="mt-6 font-display text-5xl font-bold text-cream">
            לא מצאנו את ההזמנה הזו
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
            ההזמנות נשמרות בדפדפן שבו הוזמנו, אז ייתכן שהקישור נפתח במכשיר אחר
            — או שהתגנבה טעות במספר ({orderNumber}).
          </p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-full bg-ember px-8 py-3.5 font-bold text-cream transition hover:bg-ember-bright"
          >
            חזרה לעמוד הבית
          </Link>
        </div>
      </CheckoutShell>
    );
  }

  /* ---------- אישור ---------- */
  return (
    <CheckoutShell>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium tracking-widest text-ember">
          ההזמנה נקלטה!
        </p>
        <h1
          data-order-number
          dir="ltr"
          className="mt-4 font-display text-8xl font-bold leading-none text-cream sm:text-9xl"
        >
          {order.orderNumber}
        </h1>
        <p className="mt-5 text-xl text-cream">
          מתחילים למתוח את הבצק 👨‍🍳
        </p>
        <p className="mt-2 text-muted">
          {METHOD_LABELS[order.method]} · זמן משוער:{" "}
          <span className="font-bold text-ember-bright">
            {ETA_LABELS[order.method]}
          </span>
        </p>

        {/* תקציר ההזמנה */}
        <div className="mt-10 rounded-3xl border border-line bg-surface p-6 text-start">
          <h2 className="font-display text-2xl font-bold text-cream">
            מה הזמנת
          </h2>
          <ul className="mt-3 divide-y divide-line/50">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-cream">
                    {item.qty > 1 && (
                      <span className="text-ember-bright">{item.qty}× </span>
                    )}
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {SIZE_LABELS[item.size]}
                    {item.toppings.length > 0 && (
                      <> · {item.toppings.join(" · ")}</>
                    )}
                  </p>
                </div>
                <span className="shrink-0 font-display text-2xl font-bold text-cream">
                  ₪{item.price * item.qty}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex items-baseline justify-between border-t border-line/60 pt-4">
            <span className="text-sm text-muted">סה&quot;כ</span>
            <span className="font-display text-3xl font-bold text-cream">
              <span className="text-xl text-ember-bright">₪</span>
              {order.total}
            </span>
          </div>
          {order.method === "delivery" && order.address && (
            <p className="mt-3 text-sm text-muted">משלוח אל: {order.address}</p>
          )}
          {order.notes && (
            <p className="mt-1 text-sm text-muted">הערות: {order.notes}</p>
          )}
          <p className="mt-3 text-xs text-muted">
            התשלום במזומן או באשראי במעמד המסירה 🍕
          </p>
        </div>

        {/* וואטסאפ — ערוץ השליחה בפועל בשלב הפרונטאנד־בלבד */}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href={buildWhatsAppLink(order)}
            target="_blank"
            rel="noopener noreferrer"
            data-whatsapp-link
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25d366] px-8 py-3.5 font-bold text-[#08341c] transition hover:brightness-110 sm:w-auto"
          >
            <WhatsAppIcon className="h-5 w-5" />
            שלחו לנו וואטסאפ עם מספר ההזמנה
          </a>
          <Link
            href="/"
            className="w-full rounded-full border border-line px-8 py-3.5 font-bold text-muted transition-colors hover:border-ember/60 hover:text-cream sm:w-auto"
          >
            חזרה לעמוד הבית
          </Link>
        </div>
        <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-muted">
          שליחת הוואטסאפ מעבירה אלינו את סיכום ההזמנה — ככה נדע להתחיל לעבוד
          עליה.
        </p>
      </div>
    </CheckoutShell>
  );
}
