"use client";

/**
 * M4 — עמוד ה־Checkout.
 *
 * שתי עמודות בדסקטופ (טופס | סיכום הזמנה חי מה־store), נערם במובייל
 * (סיכום למעלה). ולידציה בעברית עם aria-invalid/aria-describedby ופוקוס
 * על השדה הראשון שנכשל. בלי אנימציות כניסה — עמוד תשלום צריך להיות רגוע.
 *
 * אין backend בשלב זה (החלטת מוצר): השליחה נשמרת ב־localStorage דרך
 * lib/orders ומנווטת לעמוד האישור.
 * TODO: replace with real backend (API route + DB) when needed.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { selectCartTotal, useCartStore } from "@/store/cart";
import { createOrder, type OrderMethod } from "@/lib/orders";
import { isValidIsraeliMobile, normalizePhone } from "@/lib/validation";
import { SIZE_LABELS } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import CheckoutShell from "@/components/checkout/CheckoutShell";

/* ------------------------------------------------------------------ */
/* טיפוסי טופס                                                         */
/* ------------------------------------------------------------------ */

type FieldId = "name" | "phone" | "city" | "street";
type Errors = Partial<Record<FieldId, string>>;

interface FormValues {
  name: string;
  phone: string;
  method: OrderMethod;
  city: string;
  street: string;
  floor: string;
  notes: string;
}

const INITIAL_VALUES: FormValues = {
  name: "",
  phone: "",
  method: "delivery",
  city: "",
  street: "",
  floor: "",
  notes: "",
};

/** סדר הפוקוס כשיש כמה שגיאות */
const FIELD_ORDER: FieldId[] = ["name", "phone", "city", "street"];

function validate(values: FormValues): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) {
    errors.name = "איך קוראים לך? נשמח לשם מלא";
  }
  if (values.phone.trim() === "") {
    errors.phone = "צריך מספר נייד כדי לעדכן כשההזמנה בדרך";
  } else if (!isValidIsraeliMobile(values.phone)) {
    errors.phone = "המספר לא נראה כמו נייד ישראלי — למשל 052-1234567";
  }
  if (values.method === "delivery") {
    if (values.city.trim() === "") errors.city = "לאן שולחים? חסרה עיר";
    if (values.street.trim() === "")
      errors.street = "חסרים רחוב ומספר בית למשלוח";
  }
  return errors;
}

/* ------------------------------------------------------------------ */
/* עזרי עיצוב                                                          */
/* ------------------------------------------------------------------ */

const inputClass = (invalid: boolean) =>
  `w-full rounded-xl border bg-surface-raised px-4 py-3 text-cream placeholder:text-muted/50 transition-colors focus:outline-none focus-visible:outline-none focus:border-ember ${
    invalid ? "border-[#c9584a]" : "border-line"
  }`;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-[#ffa294]">
      {message}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* סיכום ההזמנה (חי מה־store)                                          */
/* ------------------------------------------------------------------ */

function OrderSummary() {
  const items = useCartStore((s) => s.items);
  const total = useCartStore(selectCartTotal);

  return (
    <aside
      aria-label="סיכום הזמנה"
      className="rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-8"
    >
      <h2 className="font-display text-3xl font-bold text-cream">
        סיכום הזמנה
      </h2>
      <ul className="mt-4 divide-y divide-line/50">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="font-medium text-cream">
                {item.qty > 1 && (
                  <span className="text-ember-bright">{item.qty}× </span>
                )}
                {item.name}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {SIZE_LABELS[item.size]}
                {item.toppings.length > 0 && <> · {item.toppings.join(" · ")}</>}
              </p>
            </div>
            <span className="shrink-0 font-display text-2xl font-bold text-cream">
              ₪{item.price * item.qty}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-line/60 pt-4">
        <span className="text-sm text-muted">סה&quot;כ לתשלום</span>
        <span className="font-display text-4xl font-bold text-cream">
          <span className="text-2xl text-ember-bright">₪</span>
          {total}
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">התשלום במעמד המסירה</p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* העמוד                                                               */
/* ------------------------------------------------------------------ */

export default function CheckoutClient() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const total = useCartStore(selectCartTotal);
  const clearCart = useCartStore((s) => s.clearCart);

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "redirecting">(
    "idle"
  );

  /* ה־store חי רק בדפדפן — מציירים את התוכן אחרי hydration כדי למנוע
     אי־התאמה מול ה־HTML של השרת (שם העגלה תמיד ריקה). */
  const hydrated = useHydrated();

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((f) => nextErrors[f]);
    if (firstInvalid) {
      document.getElementById(`co-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("submitting");
    /* "עיבוד" קצר — משוב אנושי; אין קריאת רשת בשלב הפרונטאנד־בלבד */
    await new Promise((resolve) => setTimeout(resolve, 700));

    const address =
      values.method === "delivery"
        ? `${values.street.trim()}, ${values.city.trim()}${
            values.floor.trim() ? ` (קומה/דירה: ${values.floor.trim()})` : ""
          }`
        : null;

    const { orderNumber } = createOrder({
      name: values.name.trim(),
      phone: normalizePhone(values.phone),
      method: values.method,
      address,
      notes: values.notes.trim() || null,
      items,
      total,
    });

    setStatus("redirecting");
    clearCart();
    /* export סטטי: מספר ההזמנה עובר כ־query param (ראו app/checkout/success) */
    router.push(`/checkout/success/?order=${orderNumber}`);
  };

  /* ---------- שלד עד שה־store זמין ---------- */
  if (!hydrated) {
    return (
      <CheckoutShell>
        <h1 className="font-display text-5xl font-bold text-cream sm:text-6xl">
          לתשלום
        </h1>
        <p className="mt-3 text-muted">טוען את ההזמנה שלך…</p>
      </CheckoutShell>
    );
  }

  /* ---------- אחרי שליחה מוצלחת — בדרך לעמוד האישור ---------- */
  if (status === "redirecting") {
    return (
      <CheckoutShell>
        <div className="mx-auto max-w-xl py-20 text-center">
          <h1 className="font-display text-5xl font-bold text-cream">
            ההזמנה נקלטה!
          </h1>
          <p className="mt-4 text-muted">מעבירים אותך לעמוד האישור…</p>
        </div>
      </CheckoutShell>
    );
  }

  /* ---------- עגלה ריקה ---------- */
  if (items.length === 0) {
    return (
      <CheckoutShell>
        <div className="mx-auto max-w-xl py-16 text-center">
          <p className="font-display text-7xl" aria-hidden="true">
            🍕
          </p>
          <h1 className="mt-6 font-display text-5xl font-bold text-cream sm:text-6xl">
            הסל עדיין ריק
          </h1>
          <p className="mx-auto mt-4 max-w-sm leading-relaxed text-muted">
            אי אפשר לשלם על פיצה שעוד לא קיימת. בונים אחת משלך — זה לוקח פחות
            מדקה.
          </p>
          <Link
            href="/#builder"
            className="mt-8 inline-block rounded-full bg-ember px-8 py-3.5 font-bold text-cream transition hover:bg-ember-bright"
          >
            לבנות פיצה
          </Link>
        </div>
      </CheckoutShell>
    );
  }

  const submitting = status === "submitting";

  /* ---------- הטופס ---------- */
  return (
    <CheckoutShell>
      <h1 className="font-display text-5xl font-bold text-cream sm:text-6xl">
        לתשלום
      </h1>
      <p className="mt-3 text-muted">
        עוד רגע הפיצה בתנור — צריך רק כמה פרטים.
      </p>

      <div className="mt-10 flex flex-col-reverse gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-14">
        {/* ---------------- הטופס ---------------- */}
        <form noValidate onSubmit={handleSubmit} className="space-y-7">
          {/* שם מלא */}
          <div>
            <label
              htmlFor="co-name"
              className="mb-2 block text-sm font-medium text-cream"
            >
              שם מלא
            </label>
            <input
              id="co-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="ישראל ישראלי"
              value={values.name}
              onChange={(e) => setField("name", e.target.value)}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "co-name-error" : undefined}
              className={inputClass(!!errors.name)}
            />
            <FieldError id="co-name-error" message={errors.name} />
          </div>

          {/* טלפון נייד */}
          <div>
            <label
              htmlFor="co-phone"
              className="mb-2 block text-sm font-medium text-cream"
            >
              טלפון נייד
            </label>
            <input
              id="co-phone"
              name="phone"
              type="tel"
              dir="ltr"
              inputMode="tel"
              autoComplete="tel"
              placeholder="052-1234567"
              value={values.phone}
              onChange={(e) => setField("phone", e.target.value)}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "co-phone-error" : undefined}
              className={inputClass(!!errors.phone)}
            />
            <FieldError id="co-phone-error" message={errors.phone} />
          </div>

          {/* אופן קבלה */}
          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-cream">
              אופן קבלה
            </legend>
            <div className="flex rounded-full border border-line bg-surface p-1">
              {(
                [
                  { id: "delivery", label: "משלוח" },
                  { id: "pickup", label: "איסוף עצמי" },
                ] as const
              ).map((opt) => {
                const active = values.method === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex-1 cursor-pointer rounded-full px-2 py-2.5 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember ${
                      active ? "bg-ember text-cream" : "text-muted hover:text-cream"
                    }`}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={opt.id}
                      checked={active}
                      onChange={() => setField("method", opt.id)}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* כתובת — נחשף רק במשלוח */}
          {values.method === "delivery" && (
            <div className="space-y-5 rounded-2xl border border-line/70 bg-surface p-5">
              <div>
                <label
                  htmlFor="co-city"
                  className="mb-2 block text-sm font-medium text-cream"
                >
                  עיר
                </label>
                <input
                  id="co-city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="תל אביב"
                  value={values.city}
                  onChange={(e) => setField("city", e.target.value)}
                  aria-invalid={errors.city ? true : undefined}
                  aria-describedby={errors.city ? "co-city-error" : undefined}
                  className={inputClass(!!errors.city)}
                />
                <FieldError id="co-city-error" message={errors.city} />
              </div>
              <div>
                <label
                  htmlFor="co-street"
                  className="mb-2 block text-sm font-medium text-cream"
                >
                  רחוב ומספר
                </label>
                <input
                  id="co-street"
                  name="street"
                  type="text"
                  autoComplete="street-address"
                  placeholder="הרצל 12"
                  value={values.street}
                  onChange={(e) => setField("street", e.target.value)}
                  aria-invalid={errors.street ? true : undefined}
                  aria-describedby={
                    errors.street ? "co-street-error" : undefined
                  }
                  className={inputClass(!!errors.street)}
                />
                <FieldError id="co-street-error" message={errors.street} />
              </div>
              <div>
                <label
                  htmlFor="co-floor"
                  className="mb-2 block text-sm font-medium text-cream"
                >
                  קומה / דירה{" "}
                  <span className="font-normal text-muted">(לא חובה)</span>
                </label>
                <input
                  id="co-floor"
                  name="floor"
                  type="text"
                  placeholder="קומה 3, דירה 7"
                  value={values.floor}
                  onChange={(e) => setField("floor", e.target.value)}
                  className={inputClass(false)}
                />
              </div>
            </div>
          )}

          {/* הערות למטבח */}
          <div>
            <label
              htmlFor="co-notes"
              className="mb-2 block text-sm font-medium text-cream"
            >
              הערות למטבח{" "}
              <span className="font-normal text-muted">(לא חובה)</span>
            </label>
            <textarea
              id="co-notes"
              name="notes"
              rows={3}
              placeholder="בלי בצל בבקשה, לצלצל כשמגיעים…"
              value={values.notes}
              onChange={(e) => setField("notes", e.target.value)}
              className={`${inputClass(false)} resize-none`}
            />
          </div>

          {/* אופן התשלום */}
          <div className="rounded-2xl border border-ember/40 bg-ember/10 px-4 py-3.5 text-sm leading-relaxed text-cream">
            התשלום במזומן או באשראי במעמד המסירה 🍕
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-ember py-4 text-lg font-bold text-cream shadow-[0_0_30px_rgba(232,89,12,0.25)] transition hover:bg-ember-bright disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? "שולחים את ההזמנה…" : `שליחת הזמנה · ₪${total}`}
          </button>
        </form>

        {/* ---------------- הסיכום ---------------- */}
        <OrderSummary />
      </div>
    </CheckoutShell>
  );
}
