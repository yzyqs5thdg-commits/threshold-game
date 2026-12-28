import type { CSSProperties } from "react";
/**
 * The whole product runs on one idea: a single night. The hour sets the sky, the page color, the
 * ink and the light inside the model, so where you are in the story is something you can see.
 */
export interface Sky { hour: number; ground: string; ink: string; soft: string; line: string; key: number; fill: number; lamps: number; sun: string }

export const SKIES: Sky[] = [
  { hour: 17, ground: "#ff8f9c", ink: "#2a0b2e", soft: "#6a2246", line: "#ec6f85", key: 2.5, fill: 1.5, lamps: 0.35, sun: "#ffe3ee" },
  { hour: 20, ground: "#5b3f8f", ink: "#ffffff", soft: "#d9cdf2", line: "#7c60b3", key: 1.1, fill: 0.85, lamps: 2.2, sun: "#c7a5ff" },
  { hour: 24, ground: "#141a4a", ink: "#ffffff", soft: "#b4bbea", line: "#30387a", key: 0.65, fill: 0.55, lamps: 3.4, sun: "#8ea2ff" },
  { hour: 28, ground: "#0e2a5c", ink: "#ffffff", soft: "#aec7ee", line: "#28508f", key: 0.8, fill: 0.65, lamps: 2.8, sun: "#8fb6ff" },
  { hour: 30, ground: "#8fc3f0", ink: "#0d1a38", soft: "#2c4a73", line: "#6aa6dc", key: 1.9, fill: 1.1, lamps: 0.8, sun: "#fff0d8" },
  { hour: 32, ground: "#e4f1fb", ink: "#0d1a38", soft: "#47597a", line: "#bcd6ea", key: 3.5, fill: 2.9, lamps: 0, sun: "#fff6ea" },
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const mix = (a: string, b: string, k: number) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, "0")).join("")}`; };

const lum = (h: string) => { const [r, g, b] = hex(h).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }) as [number, number, number]; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Contrast between two colors, 1 to 21. */
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** The table the model stands on takes the color of the sky, so nothing ever reads as paper or sand. */
export const tableAt = (s: Sky): string => s.hour >= 30 ? "#b4dcfb" : mix(s.ground, "#ffffff", s.hour >= 20 && s.hour <= 28.5 ? 0.34 : 0.62);

/** Hour runs from 17 (closing time) to 32 (eight the next morning). */
export function skyAt(hour: number): Sky {
  const h = Math.max(SKIES[0]!.hour, Math.min(SKIES.at(-1)!.hour, hour));
  let i = 0;
  while (i < SKIES.length - 2 && h > SKIES[i + 1]!.hour) i++;
  const a = SKIES[i]!, b = SKIES[i + 1]!, k = (h - a.hour) / (b.hour - a.hour);
  const n = (x: number, y: number) => x + (y - x) * k;
  // Ink never passes through gray. It is whichever of the two reads better on the sky at that minute.
  const ground = mix(a.ground, b.ground, k), dark = [a.ink, b.ink].find((x) => x !== "#ffffff") ?? "#0d1a38";
  const ink = contrast("#ffffff", ground) >= contrast(dark, ground) ? "#ffffff" : dark;
  let fade = 0.3; while (fade > 0 && contrast(mix(ink, ground, fade), ground) < 4.6) fade -= 0.02;
  return { hour: h, ground, ink, soft: mix(ink, ground, Math.max(0, fade)), line: mix(a.line, b.line, k), key: n(a.key, b.key), fill: n(a.fill, b.fill), lamps: n(a.lamps, b.lamps), sun: mix(a.sun, b.sun, k) };
}

export const COLORS = { crew: "#ff3b1f", money: "#ffcf2e", safe: "#12b886" } as const;
/** The colors of an hour, as CSS variables. Kept out of the client files so server pages can use it too. */
export const skyVars = (h: number) => { const s = skyAt(h); return { "--ground": s.ground, "--ink": s.ink, "--soft": s.soft, "--line": s.line, "--hour": h } as CSSProperties; };
