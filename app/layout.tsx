import type { Metadata, Viewport } from "next";
import { Heebo, Karantina } from "next/font/google";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
});

const karantina = Karantina({
  variable: "--font-karantina",
  weight: ["300", "400", "700"],
  subsets: ["hebrew", "latin"],
});

/**
 * כתובת הפרודקשן — GitHub Pages תחת תת־נתיב /la-forno-pizza.
 * metadataBase הופך את נתיבי ה־OG/Twitter/icon היחסיים שלמטה לכתובות מוחלטות
 * (next מצרף את ה־pathname של metadataBase, כך ש־/img/... הופך ל־
 * /la-forno-pizza/img/...). החליפו בדומיין אמיתי אם וכשעוברים לדומיין מותאם.
 */
const SITE_URL = "https://eitai.github.io/la-forno-pizza/";

const SITE_TITLE = "לה פורנו — פיצה מתנור אבן";
const SITE_DESCRIPTION =
  "פיצריית תנור אבן שכונתית: בצק של 48 שעות, עגבניות סן מרצאנו ומוצרלה טרייה. בנו פיצה משלכם והזמינו אונליין — מוכנה ב־90 שניות של 380 מעלות.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: "לה פורנו",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/img/menu/margherita.webp",
        alt: "פיצה מרגריטה מתנור אבן — מוצרלה טרייה ובזיליקום על אבן כהה",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/img/menu/margherita.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#141110",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${karantina.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-cream">
        {/* קישור דילוג — הפריט הראשון בסדר המיקוד; נגלה רק בפוקוס מקלדת */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ember focus:px-6 focus:py-3 focus:font-bold focus:text-cream"
        >
          דילוג לתוכן הראשי
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
