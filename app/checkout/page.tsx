import type { Metadata } from "next";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "לתשלום — לה פורנו",
  description: "כמה פרטים אחרונים והפיצה נכנסת לתנור.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
