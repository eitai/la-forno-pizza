"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * true רק אחרי hydration בדפדפן.
 *
 * מאפשר לצייר תוכן שתלוי במצב שחי רק בלקוח (עגלת ה־Zustand, localStorage)
 * בלי אי־התאמת hydration: השרת ורינדור ה־hydration מקבלים false, ומיד
 * אחר כך React מרנדר שוב עם true.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
