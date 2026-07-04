"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import PizzaSVG from "@/components/PizzaSVG";

const STEAM_PUFFS = [
  { width: 90, height: 150, insetStart: "30%", top: "8%", delay: "0s", drift: "18px", duration: "5.5s" },
  { width: 70, height: 130, insetStart: "52%", top: "4%", delay: "1.8s", drift: "-14px", duration: "6.2s" },
  { width: 110, height: 160, insetStart: "40%", top: "12%", delay: "3.4s", drift: "10px", duration: "5.8s" },
];

export default function Hero() {
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        "[data-hero-pizza]",
        { scale: 0.82, opacity: 0, rotate: -10 },
        { scale: 1, opacity: 1, rotate: 0, duration: 1.4 }
      )
        .fromTo(
          "[data-hero-stagger]",
          { y: 32, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.15 },
          "-=0.9"
        )
        .fromTo(
          "[data-hero-cue]",
          { opacity: 0 },
          { opacity: 1, duration: 0.6 },
          "-=0.2"
        );
    }, scopeRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scopeRef}
      id="top"
      className="relative flex min-h-svh flex-col justify-center overflow-hidden pt-16"
    >
      {/* Warm oven glow behind the pizza */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 58%, rgba(232,89,12,0.16), transparent 70%)",
        }}
      />
      {/* Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-4">
        {/* Copy */}
        <div className="order-2 text-center lg:order-1 lg:text-start">
          <h1
            data-hero-stagger
            className="font-display text-6xl font-bold leading-[0.95] text-cream sm:text-7xl lg:text-8xl"
          >
            פיצה מהתנור.
            <br />
            <span className="text-ember-bright">ישר אליך.</span>
          </h1>

          <p
            data-hero-stagger
            className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-muted lg:mx-0"
          >
            בצק של 48 שעות, עגבניות סן מרצאנו ומוצרלה טרייה — נאפים בתנור אבן
            ב־380 מעלות, במשך 90 שניות בדיוק.
          </p>

          <div
            data-hero-stagger
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
          >
            <a
              href="#builder"
              className="inline-flex items-center justify-center rounded-full bg-ember px-8 py-4 text-lg font-bold text-cream shadow-[0_0_40px_rgba(232,89,12,0.35)] transition hover:bg-ember-bright hover:shadow-[0_0_55px_rgba(255,122,47,0.45)]"
            >
              בנה את הפיצה שלך
            </a>
            <a
              href="#menu"
              className="text-sm text-muted underline-offset-4 transition-colors hover:text-cream hover:underline"
            >
              או הצץ בתפריט המיוחדים
            </a>
          </div>
        </div>

        {/* Pizza + rising steam */}
        <div className="order-1 lg:order-2">
          <div
            data-hero-pizza
            className="relative mx-auto aspect-square w-[min(78vw,340px)] sm:w-[min(60vw,420px)] lg:w-[min(42vw,520px)]"
          >
            {/* Steam (CSS loop, disabled with prefers-reduced-motion) */}
            <div aria-hidden="true" className="absolute inset-0 z-10">
              {STEAM_PUFFS.map((puff, i) => (
                <span
                  key={i}
                  className="steam-puff"
                  style={{
                    width: puff.width,
                    height: puff.height,
                    insetInlineStart: puff.insetStart,
                    top: puff.top,
                    animationDelay: puff.delay,
                    animationDuration: puff.duration,
                    ["--steam-drift" as string]: puff.drift,
                  }}
                />
              ))}
            </div>

            <div className="pizza-rotator h-full w-full">
              <PizzaSVG className="h-full w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-down cue */}
      <a
        data-hero-cue
        href="#story"
        className="relative z-10 mx-auto mb-6 flex flex-col items-center gap-2 text-muted transition-colors hover:text-cream"
        aria-label="גללו למטה אל הסיפור שלנו"
      >
        <span className="text-xs tracking-widest">גללו לגלות</span>
        <svg
          className="scroll-cue-icon"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
