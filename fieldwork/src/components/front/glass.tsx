"use client";

import { useEffect, useRef } from "react";
import { createDrop, rgb, type Rgb } from "./drop";
import { play } from "./sound";

/**
 * One drop of glass that stays with the reader for the whole page.
 *
 * The page marks its sections with data-scene, and the drop does a different job in each:
 *   lens  follows the pointer over type and shows the data-under words through the glass
 *   read  runs down a list, marks each data-row as it passes and takes in ink from the bad ones
 *   seal  sets that ink into sealing wax on the data-seal spot
 *   rest  sits on the data-rest spot nearest the middle of the screen
 *   stop  is the full stop in the data-stop spot, and a lens again if you point at the word
 *
 * A section's data-ground is the color of the room. The page fades from one to the next.
 */

const RED = rgb("#c03b2d"), PINE = rgb("#0f5d4d"), BLUSH = rgb("#f6cfc6"), WHITE = rgb("#ffffff");
const mix = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: Rgb) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;

type Word = { el: HTMLElement; font: string; color: string; spacing: string; center: boolean; rise: number; bits: { text: string; x: number; y: number }[] | null };

/** Where each word of a wrapped paragraph sits inside its element, so it can be redrawn under the glass. */
function bitsOf(el: HTMLElement) {
  const home = el.getBoundingClientRect();
  const bits: { text: string; x: number; y: number }[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    for (const m of (node.textContent ?? "").matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const b = range.getBoundingClientRect();
      bits.push({ text: m[0], x: b.left - home.left, y: (b.top + b.bottom) / 2 - home.top });
    }
  }
  return bits;
}

export function Glass({ wait = 0 }: { wait?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drop = createDrop(cv);
    const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    const rows = [...document.querySelectorAll<HTMLElement>("[data-row]")];
    const badRows = rows.filter((el) => el.dataset.bad === "yes").length;
    if (!drop) root.dataset.glass = "off";

    let box = 0, dpr = 1;
    let words: Word[] = [];
    const lensR = () => Math.min(178, Math.max(78, window.innerWidth * 0.11));
    const sheet = document.createElement("canvas");
    const ink = sheet.getContext("2d")!;

    const collect = () => {
      words = [...document.querySelectorAll<HTMLElement>("[data-glass], [data-see]")].map((el) => {
        const s = getComputedStyle(el);
        const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        ink.font = font;
        const m = ink.measureText("Hg");
        return { el, font, color: s.color, spacing: s.letterSpacing, center: s.textAlign === "center", rise: (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, bits: el.dataset.see === undefined ? null : bitsOf(el) };
      });
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      box = Math.ceil(lensR() * 3.2);
      cv.style.width = cv.style.height = `${box}px`;
      cv.width = cv.height = sheet.width = sheet.height = Math.round(box * dpr);
      collect();
    };

    /** Redraw the words that lie beneath the drop, with the hidden ones in place of the shown. */
    const under = (x: number, y: number, r: number, paper: Rgb) => {
      const half = box / 2, reach = r * 1.5;
      let any = false;
      for (const w of words) {
        const b = w.el.getBoundingClientRect();
        if (b.bottom < y - reach || b.top > y + reach || b.right < x - reach - 200 || b.left > x + reach + 200) continue;
        if (!any) {
          ink.setTransform(dpr, 0, 0, dpr, 0, 0);
          ink.fillStyle = css(paper);
          ink.fillRect(0, 0, box, box);
          any = true;
        }
        ink.font = w.font;
        if ("letterSpacing" in ink) ink.letterSpacing = w.spacing === "normal" ? "0px" : w.spacing;
        ink.fillStyle = w.el.dataset.hot !== undefined ? "#c03b2d" : w.color;
        if (w.bits) {
          ink.textAlign = "left";
          for (const k of w.bits) ink.fillText(k.text, b.left + k.x - x + half, b.top + k.y + w.rise - y + half);
        } else {
          ink.textAlign = w.center ? "center" : "left";
          ink.fillText(w.el.dataset.under ?? w.el.textContent ?? "", (w.center ? (b.left + b.right) / 2 : b.left) - x + half, (b.top + b.bottom) / 2 + w.rise - y + half);
        }
      }
      return any ? sheet : null;
    };

    let mouse: { x: number; y: number } | null = null, moved = -1e9;
    let x = window.innerWidth / 2, y = window.innerHeight * 0.45, vx = 0, vy = 0, r = 0, vr = 0;
    let morph = 0, flash = 0, stir = 0, dx = 1, dy = 0, stain = 0;
    let ground: Rgb = rgb(scenes[0]?.dataset.ground ?? "#f4f7f6"), paper: Rgb = ground, wax: Rgb = RED, shown = "";
    let t = 0, last = 0, age = 0, raf = 0, passed = -1, sealed = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      age += dt;
      if (!still) t += dt;
      const ease = (k: number) => (still ? 1 : 1 - Math.exp(-dt * k));
      const W = window.innerWidth, H = window.innerHeight, small = W < 768;
      let scene = scenes[0];
      for (const s of scenes) if (s.getBoundingClientRect().top < H * 0.55) scene = s;
      if (!scene) return;
      const kind = scene.dataset.scene;
      let tx = W / 2, ty = H / 2, tr = 40, wantMorph = 0, stiff = 70, damp = 13, wantInk = 0;
      let room = rgb(scene.querySelector<HTMLElement>('[data-here="yes"]')?.dataset.room ?? scene.dataset.ground ?? "#f4f7f6"), fill: Rgb | null = null;

      const spot = (el: HTMLElement | null) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        tx = b.left + b.width / 2;
        ty = b.top + b.height / 2;
        tr = b.width / 2;
        if (el.dataset.fill) fill = rgb(el.dataset.fill);
      };

      if (kind === "lens") {
        const hot = scene.querySelector("[data-hot]")?.getBoundingClientRect();
        // In the chat the glass stays on the answer, so it never covers the words that explain the page.
        const page = scene.querySelector<HTMLElement>("[data-paper]"), at = page?.getBoundingClientRect();
        tr = at && hot ? Math.min(lensR(), hot.height * 1.02) : lensR();
        if (page) fill = rgb(page.dataset.paper!);
        const over = mouse && (!at || (mouse.x > at.left && mouse.x < at.right && mouse.y > at.top && mouse.y < at.bottom));
        if (mouse && over && now - moved < 2400) {
          tx = mouse.x;
          ty = mouse.y;
          stiff = 120;
          damp = 16;
        } else if (hot) {
          tx = hot.left + hot.width * (still ? 0.3 : 0.5 + (at ? 0.24 : 0.46) * Math.sin(t * 0.7 - 1.2));
          ty = hot.top + hot.height * (0.5 + (still ? 0 : 0.12 * Math.sin(t * 1.1)));
          stiff = 22;
          damp = 8;
        }
      } else if (kind === "read") {
        const b = scene.querySelector("[data-rail]")!.getBoundingClientRect();
        const bad = rows.slice(0, passed + 1).filter((el) => el.dataset.bad === "yes").length / Math.max(1, badRows);
        tx = b.left + b.width / 2;
        ty = Math.min(b.bottom + 30, Math.max(b.top - 30, H * 0.5));
        tr = small ? 19 + bad * 7 : 34 + bad * 24;
        stiff = 130;
        damp = 18;
        wantInk = bad;
        room = mix(room, BLUSH, bad);
      } else if (kind === "seal") {
        spot(scene.querySelector<HTMLElement>("[data-seal]"));
        fill = WHITE;
        const down = scene.dataset.down === "1", fixed = scene.dataset.tone === "pine";
        wantMorph = down ? 1 : 0;
        wantInk = fixed || scene.dataset.wash === "1" ? 0 : 1;
        if (fixed) room = PINE;
        if (!down) {
          ty -= small ? 60 : 90;
          tr *= 1.12;
        }
        stiff = down ? 210 : 60;
        damp = down ? 24 : 12;
      } else if (kind === "rest") {
        let best: HTMLElement | null = null, gap = 1e9;
        const spots = scene.querySelectorAll<HTMLElement>("[data-rest]");
        for (const el of spots) {
          const b = el.closest(".step")!.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * 0.5);
          if (d < gap) [best, gap] = [el, d];
        }
        spot(best);
        for (const el of spots) el.closest<HTMLElement>(".step")!.dataset.here = el === best ? "yes" : "no";
      } else if (kind === "stop") {
        spot(scene.querySelector<HTMLElement>("[data-stop]"));
        const word = scene.querySelector("[data-under]")?.getBoundingClientRect();
        if (mouse && word && now - moved < 2400 && mouse.y > word.top && mouse.y < word.bottom) {
          tx = mouse.x;
          ty = mouse.y;
          tr = lensR();
          stiff = 120;
          damp = 16;
        }
      }
      if (age < wait && !still) tr = 0;

      if (still) {
        x = tx; y = ty; r = tr; morph = wantMorph; vx = vy = 0;
      } else {
        vx += ((tx - x) * stiff - vx * damp) * dt;
        vy += ((ty - y) * stiff - vy * damp) * dt;
        x += vx * dt;
        y += vy * dt;
        vr += ((tr - r) * 90 - vr * 13) * dt; // a little overshoot, so it lands like a drop
        r = Math.max(0, r + vr * dt);
        morph += (wantMorph - morph) * (1 - Math.exp(-dt * (wantMorph ? 9 : 6)));
      }
      const speed = Math.hypot(vx, vy);
      if (speed > 20) {
        const k = 1 - Math.exp(-dt * 14);
        dx += (vx / speed - dx) * k;
        dy += (vy / speed - dy) * k;
        const l = Math.hypot(dx, dy) || 1;
        dx /= l;
        dy /= l;
      }
      stir += (Math.min(1, speed / 1500) - stir) * ease(9);
      flash *= Math.exp(-dt * 4.5);
      stain += (wantInk - stain) * ease(3.2);
      wax = mix(wax, scene.dataset.tone === "pine" ? PINE : RED, ease(12));
      ground = mix(ground, room, ease(4.5));
      paper = mix(paper, fill ?? ground, ease(fill ? 9 : 14));
      const color = css(ground);
      if (color !== shown) root.style.setProperty("--ground", (shown = color));

      // Wax meets paper: say so once.
      const nowSealed = wantMorph === 1 && morph > 0.9 && Math.hypot(tx - x, ty - y) < 14;
      if (nowSealed && !sealed) {
        play("stamp");
        scene.dispatchEvent(new CustomEvent("sealed"));
      }
      sealed = nowSealed;

      // Mark every row the drop has gone past.
      if (rows.length) {
        const line = kind === "read" ? y : rows[0].getBoundingClientRect().top > H * 0.5 ? -1e9 : 1e9;
        let k = -1;
        for (let i = 0; i < rows.length; i++) {
          const b = rows[i].getBoundingClientRect();
          if (b.top + b.height / 2 < line) k = i;
          else break;
        }
        if (k !== passed) {
          const near = Math.abs(k - passed) < 6;
          rows.forEach((el, i) => (el.dataset.done = i <= k ? "yes" : "no"));
          if (k > passed) {
            const bad = rows.slice(passed + 1, k + 1).some((el) => el.dataset.bad === "yes");
            if (bad && near) flash = 1;
            if (near) play(bad ? "bad" : "good");
          }
          passed = k;
          scenes.find((s) => s.dataset.scene === "read")?.dispatchEvent(new CustomEvent("passed", { detail: k + 1 }));
        }
      }
      if (drop) {
        const size = Math.max(1, r);
        drop.draw({ r: size, t, stir: still ? 0 : stir, dx, dy, morph, flash, ink: stain, paper, wax, sx: x / W - 0.5, sy: y / H - 0.5 }, dpr, morph < 0.7 ? under(x, y, size, paper) : null);
        cv.style.transform = `translate3d(${x - box / 2}px, ${y - box / 2}px, 0)`;
        cv.style.opacity = r < 1.5 ? "0" : "1";
      }
    };

    const move = (e: PointerEvent) => {
      // Never cover the thing someone is about to press: over controls the glass goes back to the words.
      const at = e.target as Element;
      if (!at.closest?.('[data-scene="lens"], [data-scene="stop"]') || at.closest("header, footer, a, button")) {
        mouse = null;
        return;
      }
      mouse = { x: e.clientX, y: e.clientY };
      moved = performance.now();
    };
    let gone = false;
    void document.fonts.ready.then(() => {
      if (gone) return;
      size();
      drop?.mark();
      last = performance.now();
      raf = requestAnimationFrame(tick);
      if (drop) root.dataset.glass = "on";
    });
    const swapped = new MutationObserver(collect);
    scenes.forEach((s) => s.dataset.scene === "lens" && swapped.observe(s, { childList: true, characterData: true, subtree: true }));
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      swapped.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      root.style.removeProperty("--ground");
      delete root.dataset.glass;
    };
  }, [wait]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-20" />;
}
