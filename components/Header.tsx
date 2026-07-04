"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useCartStore, selectCartCount } from "@/store/cart";

const NAV_LINKS = [
  { href: "#menu", label: "תפריט" },
  { href: "#builder", label: "בנה פיצה" },
  { href: "#about", label: "אודות" },
];

export default function Header() {
  const count = useCartStore(selectCartCount);
  const openCart = useCartStore((s) => s.openCart);

  /* M3: קפיצת ה־badge כשמתווסף פריט לעגלה */
  const badgeRef = useRef<HTMLSpanElement>(null);
  const prevCountRef = useRef(count);
  useEffect(() => {
    if (
      count > prevCountRef.current &&
      badgeRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1.7 },
        { scale: 1, duration: 0.5, ease: "back.out(3)", overwrite: true }
      );
    }
    prevCountRef.current = count;
  }, [count]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <a
          href="#top"
          className="font-display text-3xl font-bold leading-none tracking-wide text-cream"
        >
          לה פורנו
          <span className="text-ember">.</span>
        </a>

        {/* Nav placeholders */}
        <nav aria-label="ניווט ראשי" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-cream"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Cart — פותח את ה־Drawer (M3); data-cart-button = יעד אנימציית התעופה */}
        <button
          type="button"
          data-cart-button
          onClick={openCart}
          aria-haspopup="dialog"
          aria-label={`עגלת קניות, ${count} פריטים`}
          className="relative rounded-full border border-line/80 bg-surface p-2.5 text-cream transition-colors hover:border-ember/60 hover:text-ember-bright"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="20" r="1.4" />
            <circle cx="17.5" cy="20" r="1.4" />
            <path d="M2.5 3.5h2.2l2.6 12.2a1.5 1.5 0 0 0 1.47 1.2h8.7a1.5 1.5 0 0 0 1.46-1.14L21.5 7.5H6.1" />
          </svg>
          {count > 0 && (
            <span
              ref={badgeRef}
              aria-hidden="true"
              className="absolute -top-1.5 -start-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-xs font-bold text-cream"
            >
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
