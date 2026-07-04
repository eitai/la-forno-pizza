import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutShell from "@/components/checkout/CheckoutShell";
import SuccessOrderResolver from "@/components/checkout/SuccessOrderResolver";

export const metadata: Metadata = {
  title: "ההזמנה נקלטה — לה פורנו",
  description: "מתחילים למתוח את הבצק. פרטי ההזמנה והזמן המשוער.",
};

/**
 * עמוד אישור ההזמנה — גרסת export סטטי.
 *
 * מספרי ההזמנה הם ערכי runtime מ־localStorage, ולכן אי אפשר לייצר route
 * דינמי מראש. במקום path param (/checkout/success/LF-1001) קוראים את המספר
 * מ־query param (?order=LF-1001). useSearchParams חייב להיות בתוך <Suspense>
 * כדי ש־output:'export' יוכל לרנדר את שלד העמוד סטטית ולהשלים בצד הלקוח.
 */
export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <CheckoutShell>
          <p className="py-20 text-center text-muted">
            רגע, מוציאים את ההזמנה מהתנור…
          </p>
        </CheckoutShell>
      }
    >
      <SuccessOrderResolver />
    </Suspense>
  );
}
