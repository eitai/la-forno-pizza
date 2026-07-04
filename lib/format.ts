/**
 * M4 — עזרי תצוגה משותפים ל־Checkout ולעמוד האישור.
 */

import type { PizzaSize } from "@/store/cart";
import type { StoredOrder } from "@/lib/orders";

export const SIZE_LABELS: Record<PizzaSize, string> = {
  personal: "אישית",
  L: "משפחתית L",
  XL: "ענקית XL",
};

export const METHOD_LABELS: Record<StoredOrder["method"], string> = {
  delivery: "משלוח",
  pickup: "איסוף עצמי",
};

/** זמן משוער לפי אופן הקבלה. */
export const ETA_LABELS: Record<StoredOrder["method"], string> = {
  delivery: "45–60 דק'",
  pickup: "20–30 דק'",
};

/** מספר הוואטסאפ של הפיצרייה (בדיוני — פורטפוליו). */
export const WHATSAPP_NUMBER = "972500000000";

/**
 * דיפ־לינק וואטסאפ עם סיכום ההזמנה המלא.
 * בהיעדר backend זהו ערוץ ה"שליחה" בפועל, לכן הטקסט מפורט:
 * מספר הזמנה, פריטים, סה"כ ואופן קבלה (+כתובת במשלוח).
 */
export function buildWhatsAppLink(order: StoredOrder): string {
  const lines: string[] = [
    `היי לה פורנו! 🍕 זו הזמנה ${order.orderNumber}`,
    `על שם ${order.name}`,
    "",
    ...order.items.map((item) => {
      const toppings =
        item.toppings.length > 0 ? ` — ${item.toppings.join(", ")}` : "";
      return `▪️ ${item.qty}× ${item.name} (${SIZE_LABELS[item.size]})${toppings}`;
    }),
    "",
    `סה"כ: ₪${order.total}`,
    order.method === "delivery"
      ? `משלוח אל: ${order.address ?? ""}`
      : "איסוף עצמי מהמסעדה",
  ];
  if (order.notes) lines.push(`הערות: ${order.notes}`);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}
