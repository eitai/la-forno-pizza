/**
 * M5 — אודות + שעות ומיקום (בדיוני).
 */

const INFO = [
  {
    label: "כתובת",
    lines: ["רחוב האופים 3, תל אביב"],
  },
  {
    label: "שעות",
    lines: ["א׳–ה׳ 12:00–23:00", "ו׳ עד כניסת השבת"],
  },
  {
    label: "טלפון",
    lines: ["03-000-0000"],
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative border-t border-line/40 py-28 sm:py-36"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-sm font-medium tracking-widest text-ember">
          מי אנחנו
        </p>
        <h2 className="mt-3 font-display text-5xl font-bold text-cream sm:text-7xl">
          אודות
        </h2>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted">
          לה פורנו נולדה מתנור אבן אחד, עקשן במיוחד, בפינת רחוב האופים. הבצק
          שלנו מותפח 48 שעות, הרוטב הוא סן מרצאנו ולא שום דבר אחר, והמוצרלה
          נקרעת ביד באותו בוקר. כל פיצה נכנסת לתנור ב־380 מעלות — ויוצאת אחרי
          90 שניות, לא שנייה יותר.
        </p>

        <dl className="mx-auto mt-12 grid max-w-2xl gap-6 sm:grid-cols-3">
          {INFO.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-line/70 bg-surface px-5 py-6"
            >
              <dt className="text-xs font-medium tracking-widest text-ember">
                {item.label}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-cream">
                {item.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
