"use client";

import { useCallback, useRef } from "react";
import type { ExhibitCase } from "@/lib/demo/exhibit";
import { clamp, lerp, span, useScrollScene } from "./use-scroll";

const CARD_W = 260;
const CARD_H = 170;

/** A steady pseudo-random number for card i, so the server and the browser agree. */
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Every question of the demo run as a slip of paper. Scrolling flies through them,
 * lays them out, turns each one its verdict's color, drops the good ones and
 * gathers the bad ones into findings.
 */
export function Sorting({ cases, findings }: { cases: ExhibitCase[]; findings: readonly { key: string; title: string }[] }) {
  const root = useRef<HTMLElement>(null);
  const slips = useRef<(HTMLDivElement | null)[]>([]);
  const heads = useRef<(HTMLHeadingElement | null)[]>([]);
  const words = useRef<(HTMLParagraphElement | null)[]>([]);
  const failed = cases.filter((c) => c.finding);
  const held = cases.length - failed.length;

  const draw = useCallback(
    (p: number, time: number) => {
      const W = root.current?.clientWidth ?? window.innerWidth;
      const H = window.innerHeight;
      const small = W < 768;
      const cols = small ? 5 : 9;
      const rows = Math.ceil(cases.length / cols);
      const gap = small ? 6 : 10;
      const gridW = Math.min(W - (small ? 32 : 96), 1240);
      const cell = Math.min((gridW - gap * (cols - 1)) / cols / CARD_W, (H * 0.72 - gap * (rows - 1)) / rows / CARD_H);
      const settle = span(p, 0.3, 0.46);
      const judge = clamp((p - 0.46) / 0.14);
      const drop = clamp((p - 0.64) / 0.12);
      const gather = span(p, 0.7, 0.84);
      const seenOf: Record<string, number> = {};

      cases.forEach((c, i) => {
        const el = slips.current[i];
        if (!el) return;
        // The cloud: cards at many depths, coming toward the reader.
        const lane = rnd(i, 1) * Math.PI * 2;
        const reach = lerp(small ? 0.42 : 0.4, 0.86, rnd(i, 2));
        const z = -3400 * rnd(i, 3) + p * 7600 - 900;
        const cx = Math.cos(lane) * W * reach;
        const cy = Math.sin(lane) * H * reach * 0.95;
        const sway = Math.sin(time / 1700 + i) * 14;
        // The grid.
        const gx = ((i % cols) - (cols - 1) / 2) * (CARD_W * cell + gap);
        const gy = (Math.floor(i / cols) - (rows - 1) / 2) * (CARD_H * cell + gap) + H * 0.075;
        let x = lerp(cx, gx, settle), y = lerp(cy + sway, gy, settle), depth = lerp(Math.min(z, 640), 0, settle), scale = lerp(small ? 0.7 : 1, cell, settle);
        let turn = lerp((rnd(i, 4) - 0.5) * 34, 0, settle);
        let alpha = lerp(clamp((z + 4300) / 900) * clamp((760 - z) / 260), 1, settle);

        const wave = clamp(judge * 1.9 - ((i % cols) / cols) * 0.9);
        const flip = Math.sin(wave * Math.PI) * 0.5;
        if (c.finding) {
          const f = findings.findIndex((x2) => x2.key === c.finding);
          const n = (seenOf[c.finding] = (seenOf[c.finding] ?? -1) + 1);
          let tx: number, ty: number, ts: number;
          if (small) {
            ts = (W - 32 - 16) / 3 / CARD_W;
            tx = (n - 1) * (CARD_W * ts + 8);
            ty = (f - 1.5) * H * 0.185 + H * 0.115;
          } else {
            const colW = Math.min(W - 96, 1320) / 4;
            ts = Math.min((colW - 24) / CARD_W, (H * 0.56) / 3 / (CARD_H + 14));
            tx = (f - 1.5) * colW - (colW - CARD_W * ts) / 2 + 12;
            ty = (n - 1) * (CARD_H * ts + 12) + H * 0.13;
          }
          x = lerp(x, tx, gather);
          y = lerp(y, ty, gather);
          scale = lerp(scale, ts, gather);
          depth += Math.sin(gather * Math.PI) * 260;
          turn += Math.sin(gather * Math.PI) * (rnd(i, 5) - 0.5) * 18;
        } else {
          const fall = clamp(drop * 1.7 - rnd(i, 6) * 0.7);
          y += fall * fall * H * 1.1;
          turn += fall * (rnd(i, 7) - 0.5) * 70;
          alpha *= 1 - fall * 0.6;
        }
        el.style.transform = `translate3d(${x - CARD_W / 2}px, ${y - CARD_H / 2}px, ${depth}px) rotate(${turn * (1 - settle * 0.15)}deg) rotateY(${flip * 180 * 0.5}deg) scale(${scale})`;
        el.style.opacity = String(alpha);
        el.style.visibility = alpha < 0.01 ? "hidden" : "visible";
        el.dataset.judged = wave > 0.5 ? "yes" : "no";
        el.dataset.open = gather > 0.6 ? "yes" : "no";
      });

      const show = [1 - span(p, 0.27, 0.33), span(p, 0.44, 0.5) * (1 - span(p, 0.62, 0.68)), span(p, 0.74, 0.82)];
      words.current.forEach((w, i) => {
        if (!w) return;
        w.style.opacity = String(show[i]);
        w.style.transform = `translate3d(0, ${(1 - show[i]) * 40}px, 0)`;
      });
      heads.current.forEach((h, f) => {
        if (!h) return;
        const t = span(p, 0.82 + f * 0.02, 0.88 + f * 0.02);
        h.style.opacity = String(t);
        const colW = Math.min(W - 96, 1320) / 4;
        const hx = small ? 16 : W / 2 + (f - 2) * colW + 12;
        const hy = small ? H / 2 + (f - 1.5) * H * 0.185 + H * 0.115 - (((W - 48) / 3 / CARD_W) * CARD_H) / 2 - 24 : H * 0.24;
        h.style.transform = `translate3d(${hx}px, ${hy + (1 - t) * 20}px, 0)`;
        h.style.width = small ? `${W - 32}px` : `${colW - 24}px`;
      });
    },
    [cases, findings],
  );
  useScrollScene(root, draw);

  return (
    <section ref={root} className="scene relative h-[520vh] bg-paper" aria-label="The demo run, question by question">
      <div className="sticky top-0 h-svh overflow-hidden" style={{ perspective: "1100px" }}>
        <p ref={(el) => void (words.current[0] = el)} className="mega absolute inset-x-0 top-1/2 -mt-[0.5em] text-center">
          {cases.length} questions.
        </p>
        <p ref={(el) => void (words.current[1] = el)} className="serif absolute inset-x-4 top-[4vh] text-center text-[clamp(2.4rem,6.4vw,6rem)] leading-none opacity-0">
          {held} answers held up.
        </p>
        <p ref={(el) => void (words.current[2] = el)} className="serif absolute inset-x-4 top-[4vh] text-center text-[clamp(2.4rem,6.4vw,6rem)] leading-none text-red opacity-0">
          {failed.length} did not.
        </p>
        <div className="absolute left-1/2 top-1/2" style={{ transformStyle: "preserve-3d" }}>
          {cases.map((c, i) => (
            <div
              key={c.id}
              ref={(el) => void (slips.current[i] = el)}
              className="slip"
              data-bad={c.finding ? "yes" : "no"}
              style={{ width: CARD_W, height: CARD_H, visibility: "hidden" }}
            >
              <p className="slip-q">{c.question}</p>
              {c.finding ? <p className="slip-a"><span className="mb-2 line-clamp-1 font-sans text-[13px] leading-4 tracking-normal opacity-80">{c.question}</span>&ldquo;{c.quote.length > 96 ? `${c.quote.slice(0, 92).replace(/\s+\S*$/, "")} ...` : c.quote}&rdquo;</p> : null}
            </div>
          ))}
        </div>
        {findings.map((f, i) => (
          <h2 key={f.key} ref={(el) => void (heads.current[i] = el)} className="absolute left-0 top-0 text-xl leading-tight opacity-0 md:text-[clamp(1.3rem,2vw,2rem)]">
            {f.title}
          </h2>
        ))}
      </div>
    </section>
  );
}
