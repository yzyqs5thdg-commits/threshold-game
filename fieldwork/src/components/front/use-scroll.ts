"use client";

import { useEffect, type RefObject } from "react";

/**
 * Calls `draw` with how far the section has been scrolled through (0 to 1), eased so it glides.
 * People who ask for less motion get `still` instead: one call, with the finished picture.
 */
export function useScrollScene(ref: RefObject<HTMLElement | null>, draw: (p: number, time: number) => void, still = 1) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const once = () => draw(still, 0);
      once();
      window.addEventListener("resize", once);
      return () => window.removeEventListener("resize", once);
    }
    let raf = 0, visible = false, p = -1;
    const frame = (time: number) => {
      const box = el.getBoundingClientRect();
      const run = Math.max(1, box.height - window.innerHeight);
      const want = Math.min(1, Math.max(0, -box.top / run));
      p = p < 0 ? want : p + (want - p) * 0.14;
      draw(p, time);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }, { rootMargin: "20% 0px" });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, draw, still]);
}

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b, eased in between. */
export const span = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
