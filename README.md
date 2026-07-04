# לה פורנו 🍕 La Forno

אתר הזמנת פיצות עם **scroll-scrub** ובונה פיצה אינטראקטיבי — פרויקט פורטפוליו
ברמת פרודקשן: עברית מלאה (RTL), עיצוב אבן כהה עם אקצנט גחלים, ואנימציות
מונעות־גלילה מקצה לקצה. המותג בדיוני; זהו אתר תדמית.

## מה יש בפנים

- **Hero** — פיצה פרוצדורלית (SVG) עם אדים עולים וזוהר תנור.
- **"מהבצק לתנור"** — סצנת scroll-scrub מוצמדת (~400vh): בצק ⇐ רוטב ⇐ גבינה
  ⇐ תוספות ⇐ תנור ⇐ מוכנה, עם GSAP ScrollTrigger.
- **בונה פיצה אינטראקטיבי** — תוספות שנופלות על הפיצה באנימציה, בחירת גודל,
  מחיר חי עם מונה, והפיצה "עפה" לעגלה.
- **תפריט מיוחדים** — 4 פיצות חתומות עם צילומים ו־fallback פרוצדורלי.
- **עגלה כ־Drawer** + **Checkout** עם ולידציה מלאה בעברית + עמוד אישור עם
  מספר הזמנה (LF-1001+) וכפתור שליחה לוואטסאפ.
- **נגישות** — ניווט מקלדת, קישור דילוג, `prefers-reduced-motion` עם fallback
  סטטי מלא, תוויות ARIA בעברית.

## סטאק

| רכיב     | בחירה                          |
| -------- | ------------------------------ |
| Framework | Next.js 16 (App Router) + TypeScript |
| אנימציה  | GSAP + ScrollTrigger + Lenis   |
| State    | Zustand                        |
| עיצוב    | Tailwind CSS v4                |
| פונטים   | Heebo + Karantina דרך `next/font` (self-hosted, בלי בקשות חיצוניות) |

## הרצה

```bash
npm install
npm run dev        # פיתוח — http://localhost:3000
npm run build      # בניית פרודקשן
npm run start      # הרצת הבנייה
```

## פרונטאנד בלבד — החלטת מוצר

לפי החלטה מפורשת (07/2026) אין backend בשלב זה:

- הזמנות נשמרות ב־`localStorage` של הדפדפן (מפתח `laforno.orders`) דרך
  `lib/orders.ts` — מודול יחיד שמרכז את כל הגישה, כך שהחלפה עתידית ל־API
  אמיתי היא נקודתית.
- ערוץ ה"שליחה" בפועל הוא **דיפ־לינק וואטסאפ** מעמוד האישור, עם סיכום
  ההזמנה המלא.
- התשלום — מזומן/אשראי במעמד המסירה (אין סליקה).
- תיקיות backend עתידיות (`app/api/`, `prisma/` ועוד) מוחרגות בכוונה
  ב־`.gitignore` עד שיוחלט להוסיף שרת.

## הצהרה

אתר תדמית — פרויקט פורטפוליו. "לה פורנו" הוא מותג בדיוני; הכתובת, הטלפון
ושעות הפתיחה להמחשה בלבד.

---

_English TL;DR: a Hebrew-first (RTL) portfolio pizza-ordering site — pinned
scroll-scrub story, interactive pizza builder, cart + checkout. Frontend-only
by product decision: orders live in `localStorage` and are handed off via a
WhatsApp deep link; the backend is deliberately deferred (and gitignored).
Built with Next.js 16, GSAP + Lenis, Zustand, Tailwind v4._
