"use client";

/**
 * קורא את מספר ההזמנה מ־?order=... ומעביר אותו ל־SuccessClient.
 * מופרד לרכיב client נפרד כי useSearchParams דורש client + <Suspense>,
 * בעוד page.tsx נשאר server component שמייצא metadata.
 * מספר חסר/ריק ⇐ SuccessClient מציג את ה־fallback של "הזמנה לא מוכרת".
 */

import { useSearchParams } from "next/navigation";
import SuccessClient from "@/components/checkout/SuccessClient";

export default function SuccessOrderResolver() {
  const params = useSearchParams();
  const orderNumber = params.get("order") ?? "";
  return <SuccessClient orderNumber={orderNumber} />;
}
