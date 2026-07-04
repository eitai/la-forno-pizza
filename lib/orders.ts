/**
 * M4 — "מאגר ההזמנות" של לה פורנו, גרסת פרונטאנד בלבד.
 *
 * לפי החלטת מוצר מפורשת: אין backend בשלב זה. ההזמנות נשמרות ב־localStorage
 * של הדפדפן (מפתח `laforno.orders`), ומספר ההזמנה LF-#### נגזר מהמספר הגבוה
 * ביותר שנשמר (מתחיל ב־LF-1001). ערוץ ה"שליחה" האמיתי הוא דיפ־לינק וואטסאפ
 * מעמוד האישור.
 *
 * כל הקוד באתר מדבר רק עם המודול הזה, כך שהחלפת המימוש בעתיד היא נקודתית.
 * TODO: replace with real backend (API route + DB) when needed.
 */

import type { CartItem } from "@/store/cart";

export type OrderMethod = "delivery" | "pickup";

export interface OrderPayload {
  name: string;
  phone: string;
  method: OrderMethod;
  /** כתובת מלאה כמחרוזת — רק במשלוח */
  address: string | null;
  notes: string | null;
  items: CartItem[];
  /** בשקלים */
  total: number;
}

export interface StoredOrder extends OrderPayload {
  orderNumber: string;
  /** ISO string */
  createdAt: string;
}

const STORAGE_KEY = "laforno.orders";
const FIRST_ORDER_NUMBER = 1001;

function isStoredOrder(value: unknown): value is StoredOrder {
  if (typeof value !== "object" || value === null) return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.orderNumber === "string" &&
    typeof o.name === "string" &&
    typeof o.total === "number" &&
    (o.method === "delivery" || o.method === "pickup") &&
    Array.isArray(o.items)
  );
}

/** קורא את כל ההזמנות; אחסון ריק/פגום מחזיר מערך ריק בשקט. */
export function readOrders(): StoredOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredOrder);
  } catch {
    return [];
  }
}

/** LF-1001, LF-1002... נגזר מהמספר הגבוה ביותר שכבר נשמר. */
function nextOrderNumber(orders: StoredOrder[]): string {
  const next = orders.reduce((max, order) => {
    const n = Number.parseInt(order.orderNumber.replace(/^LF-/, ""), 10);
    return Number.isFinite(n) ? Math.max(max, n + 1) : max;
  }, FIRST_ORDER_NUMBER);
  return `LF-${String(next).padStart(4, "0")}`;
}

/** שומר הזמנה חדשה ומחזיר את מספרה. */
export function createOrder(payload: OrderPayload): { orderNumber: string } {
  const orders = readOrders();
  const orderNumber = nextOrderNumber(orders);
  const stored: StoredOrder = {
    ...payload,
    orderNumber,
    createdAt: new Date().toISOString(),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...orders, stored]));
  return { orderNumber };
}

/** שליפת הזמנה לפי מספר (לעמוד האישור). */
export function getOrder(orderNumber: string): StoredOrder | null {
  return readOrders().find((o) => o.orderNumber === orderNumber) ?? null;
}
