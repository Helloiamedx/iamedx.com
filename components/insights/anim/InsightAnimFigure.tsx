"use client";

import { useEffect, useRef, type ReactNode } from "react";

type InsightAnimFigureProps = {
  /** Mono label above the title, e.g. "01 / Product Development". */
  eyebrow: string;
  title: string;
  /** One full cycle in ms — animation run plus the hold before it replays. */
  cycleMs: number;
  children: ReactNode;
};

/**
 * Shell + replay engine for the article's animated figures (ported from the
 * author's HTML prototypes).
 *
 * CSS owns every frame; this only toggles `is-playing`. The figure plays when a
 * quarter of it is in view, holds, then loops for as long as it stays visible —
 * leaving the viewport clears the class so nothing keeps compositing offscreen.
 * `prefers-reduced-motion` never gets the class at all, which leaves the CSS at
 * its resting state (bars at full width, curve fully drawn).
 */
export function InsightAnimFigure({
  eyebrow,
  title,
  cycleMs,
  children,
}: InsightAnimFigureProps) {
  const figureRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | null = null;
    let visible = false;

    const play = () => {
      figure.classList.remove("is-playing");
      // Force a reflow so the same class can restart the keyframes.
      void figure.offsetWidth;
      figure.classList.add("is-playing");
    };

    const tick = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      if (!visible) {
        figure.classList.remove("is-playing");
        return;
      }
      play();
      timer = window.setTimeout(tick, cycleMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const next = entries[0]?.isIntersecting ?? false;
        if (next === visible) return;
        visible = next;
        tick();
      },
      { threshold: 0.25 },
    );

    observer.observe(figure);

    return () => {
      observer.disconnect();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [cycleMs]);

  return (
    <figure className="insight-anim" ref={figureRef}>
      <span className="insight-anim__eyebrow">{eyebrow}</span>
      <p className="insight-anim__title">{title}</p>
      {children}
    </figure>
  );
}
