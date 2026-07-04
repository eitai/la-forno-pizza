import Link from "next/link";

/**
 * M4 — מעטפת משותפת לעמודי ה־Checkout והאישור:
 * הדר מינימלי (לוגו ⇐ עמוד הבית) בלי עוגני הניווט של עמוד הבית,
 * כדי שהזרימה תישאר רגועה וממוקדת.
 */
export default function CheckoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line/60 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-3xl font-bold leading-none tracking-wide text-cream"
          >
            לה פורנו
            <span className="text-ember">.</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-cream"
          >
            חזרה לתפריט
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="rtl:-scale-x-100"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </header>
      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-10 sm:px-6 sm:pt-14"
      >
        {children}
      </main>
    </div>
  );
}
