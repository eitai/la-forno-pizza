/**
 * M5 — פוטר: מותג, פרטי הפיצרייה (הבדיונית) והצהרת הפורטפוליו.
 */
export default function Footer() {
  return (
    <footer className="border-t border-line/60 bg-surface py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 md:flex-row md:justify-between md:text-start">
        <p className="font-display text-2xl font-bold text-cream">
          לה פורנו<span className="text-ember">.</span>
        </p>
        <p className="text-sm text-muted">
          רחוב האופים 3, תל אביב · א׳–ה׳ 12:00–23:00 · ו׳ עד כניסת השבת
        </p>
        <p className="text-xs text-muted/80">
          © {new Date().getFullYear()} לה פורנו · אתר תדמית — פרויקט פורטפוליו;
          המותג בדיוני ·{" "}
          <a
            href="https://www.enmstudio.co.il/?utm_source=la-forno-demo&utm_medium=footer-credit"
            target="_blank"
            rel="noopener"
            className="text-cream/90 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember"
          >
            נבנה על ידי E&M Studio
          </a>
        </p>
      </div>
    </footer>
  );
}
