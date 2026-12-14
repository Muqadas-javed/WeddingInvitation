"use client";

import { useEffect } from "react";

const IDLE_MS = 5000; // wait this long without interaction before scrolling
const SPEED = 42; // px per second

/**
 * Gently scrolls the page on its own once the visitor has been idle for 5 seconds.
 * Any touch, wheel, click or key press pauses it; it resumes after another idle period
 * and stops for good at the bottom of the page.
 */
export function useAutoScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let idle = 0;
    let last = 0;
    let pos = window.scrollY;
    let finished = false;

    const atBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

    const step = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 16;
      last = t;
      pos += (SPEED * dt) / 1000;
      window.scrollTo({ top: pos, behavior: "instant" });
      if (atBottom()) {
        finished = true;
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (finished || raf) return;
      pos = window.scrollY;
      last = 0;
      raf = requestAnimationFrame(step);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const schedule = () => {
      window.clearTimeout(idle);
      if (!finished) idle = window.setTimeout(start, IDLE_MS);
    };

    // The visitor did something: pause, then wait for them to be idle again
    const onUser = () => {
      stop();
      if (atBottom()) finished = true;
      schedule();
    };

    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, onUser, { passive: true }));
    schedule();

    return () => {
      stop();
      window.clearTimeout(idle);
      events.forEach((e) => window.removeEventListener(e, onUser));
    };
  }, [enabled]);
}
