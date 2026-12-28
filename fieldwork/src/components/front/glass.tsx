"use client";

import { useEffect, useRef } from "react";
import { play } from "./sound";

/**
 * One drop of glass that stays with the reader for the whole page.
 *
 * The page marks its sections with data-scene, and the drop does a different job in each:
 *   lens  follows the pointer over type and shows the data-under words through the glass
 *   read  runs down a list and marks each data-row as it passes
 *   seal  sets into sealing wax on the data-seal spot
 *   rest  sits beside the data-rest spot nearest the middle of the screen
 *   stop  becomes the full stop in the data-stop spot
 *
 * It is a small WebGL canvas moved around the page. The drop is a height map: glass and wax are
 * two heights and two materials, blended. The words seen through it are redrawn under it each frame.
 */

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `
precision highp float;
uniform float uBox, uR, uT, uStir, uMorph, uTone, uFlash, uPx, uFill;
uniform vec2 uDir, uSun;
uniform sampler2D uUnder, uMark;
const vec3 INK=vec3(.082,.125,.110), PINE=vec3(.059,.365,.302), PAPER=vec3(.969,.957,.933), MINT=vec3(.498,.816,.741), RED=vec3(.753,.231,.176), GOLD=vec3(.690,.514,.153);

float edge(float a){
  float glass = 1. + (.022+uStir*.05)*sin(a*2.+uT*.9) + .014*sin(a*3.-uT*1.3) + uStir*.03*sin(a*5.+uT*4.);
  float wax = 1. + .050*sin(a*3.+.6) + .034*sin(a*5.+2.1) + .020*sin(a*8.+4.);
  return mix(glass, wax, uMorph);
}
// Speed pulls the drop out along its path.
vec2 squash(vec2 q){
  float along = dot(q,uDir); vec2 side = q-uDir*along;
  return uDir*along/(1.+uStir*.20) + side*(1.+uStir*.12);
}
float height(vec2 q0){
  vec2 q = squash(q0);
  float r = length(q)/edge(atan(q.y,q.x+1e-5));
  float glass = sqrt(max(0.,1.-r*r));
  float wax = .30*sqrt(clamp((1.-r)*4.5,0.,1.)) - .10*smoothstep(.76,.66,r);
  float mark = 0.;
  if (uMorph > .3) { vec2 m = q0/1.06*.5+.5; mark = texture2D(uMark,m).r; }
  wax += .085*mark*smoothstep(.72,.62,r);
  return mix(glass, wax, smoothstep(0.,1.,uMorph));
}
// A studio made of soft boxes, for the reflections.
float box(vec3 r, vec3 d, float a, float b){ return smoothstep(a,b,dot(r,normalize(d))); }
vec3 studio(vec3 r){
  vec3 c = mix(vec3(.60,.66,.64), vec3(1.), smoothstep(-.5,.9,-r.y+r.z*.3));
  c = mix(c, INK, .85*smoothstep(.30,.0,abs(r.y-.30+.10*sin(r.x*3.+uT*.3)))*smoothstep(.92,.3,r.z));
  c += 1.7*box(r,vec3(-.55+uSun.x,-.75+uSun.y,.45),.90,.94);
  c += .8*box(r,vec3(.75+uSun.x,-.25+uSun.y,.5),.955,.975);
  c = mix(c, MINT*1.1, .75*box(r,vec3(.45,.85,.25),.72,.98));
  return c;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uBox-gl_FragCoord.y) - uBox*.5;
  vec2 q = p/uR;
  if (dot(q,q) > 2.4) { gl_FragColor = vec4(0.); return; }
  vec2 s = squash(q);
  float rad = length(s)/edge(atan(s.y,s.x+1e-5));
  float cover = smoothstep(1.+1.2*uPx/uR, 1.-1.2*uPx/uR, rad);

  // The shadow on the paper, with light gathered through the glass inside it.
  vec2 sq = q-vec2(.10,.24)*mix(1.,.38,uMorph);
  float sh = smoothstep(1.22,.45,length(sq))*mix(.20,.36,uMorph);
  vec3 shade = mix(mix(INK,PINE,.55), INK, uMorph);
  vec4 under = vec4(shade*sh, sh);
  if (cover < .003) { gl_FragColor = under; return; }

  float e = 1.6*uPx/uR;
  float h = height(q);
  vec2 g = vec2(height(q+vec2(e,0.))-height(q-vec2(e,0.)), height(q+vec2(0.,e))-height(q-vec2(0.,e)))/(2.*e);
  vec3 n = normalize(vec3(-g*mix(1.,1.25,uMorph),1.));
  float tilt = 1.-n.z;
  vec3 refl = reflect(vec3(0.,0.,-1.), n);

  // Glass: the page bent through it, darker where it is thick, a reflection on top.
  vec2 bend = -n.xy*pow(tilt,1.35)*uR*.95;
  vec2 base = p*.985;
  #define SEE(k) texture2D(uUnder, vec2(.5)+(base+bend*k)/uBox)
  vec3 seen = uFill > .5 ? vec3(SEE(.95).r, SEE(1.).g, SEE(1.05).b) : PAPER;
  vec3 glass = seen*mix(vec3(1.), vec3(.50,.70,.65), pow(tilt,1.5));
  float fres = .035+.80*pow(tilt,2.6);
  glass = mix(glass, studio(refl), clamp(fres,0.,1.));
  glass += 1.0*box(refl,vec3(-.50+uSun.x,-.62+uSun.y,.62),.955,.972)*.9;
  glass += MINT*.55*pow(tilt,1.4)*smoothstep(.35,1.,dot(normalize(n.xy+1e-5),normalize(vec2(.45,.9))));
  glass = mix(glass, glass*vec3(1.,.93,.80)+GOLD*.10, smoothstep(.55,.95,tilt)*(1.-smoothstep(.95,1.,tilt)));
  glass = mix(glass, RED, uFlash*(.25+.55*tilt));

  // Wax: soft, lit from above, a little light inside it.
  vec3 tone = mix(RED, PINE, uTone);
  vec3 L = normalize(vec3(-.5+uSun.x,-.75+uSun.y,.75));
  float dif = clamp(dot(n,L),0.,1.);
  float spec = pow(clamp(dot(refl,L),0.,1.),26.);
  float sheen = pow(clamp(dot(refl,L),0.,1.),4.);
  vec3 wax = tone*(.34+.86*dif) + tone*.16*(1.-h*2.) + vec3(1.,.92,.86)*(spec*.55+sheen*.10);

  vec3 col = mix(glass, wax, smoothstep(.18,.62,uMorph));
  gl_FragColor = vec4(mix(under.rgb, col, cover), mix(under.a, 1., cover));
}`;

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

export function Glass() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    const rows = [...document.querySelectorAll<HTMLElement>("[data-row]")];
    if (!gl) root.dataset.glass = "off";

    /* ---- drawing ---- */
    let draw: ((o: { r: number; t: number; stir: number; dx: number; dy: number; morph: number; tone: number; flash: number; x: number; y: number }) => void) | null = null;
    let box = 0, dpr = 1;
    let words: Word[] = [];
    const lensR = () => Math.min(170, Math.max(74, window.innerWidth * 0.105));
    const paper = document.createElement("canvas");
    const ink = paper.getContext("2d")!;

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
      cv.width = cv.height = paper.width = paper.height = Math.round(box * dpr);
      collect();
    };

    if (gl) {
      const make = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
      gl.bindAttribLocation(prog, 0, "a");
      gl.linkProgram(prog);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const names = ["uBox", "uR", "uT", "uStir", "uMorph", "uTone", "uFlash", "uPx", "uFill", "uDir", "uSun", "uUnder", "uMark"] as const;
      const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
      const texture = (unit: number, src: HTMLCanvasElement) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      };
      const tex = [gl.createTexture(), gl.createTexture()];
      gl.uniform1i(u.uUnder, 0);
      gl.uniform1i(u.uMark, 1);

      const mark = () => {
        const c = document.createElement("canvas");
        c.width = c.height = 256;
        const g = c.getContext("2d")!;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = "#fff";
        g.shadowColor = "#fff";
        g.shadowBlur = 5;
        g.textAlign = "center";
        g.font = 'italic 500 150px "Newsreader Variable", Georgia, serif';
        g.fillText("F", 126, 178);
        texture(1, c);
      };

      draw = (o) => {
        const W = cv.width, half = box / 2;
        let fill = 0;
        if (o.morph < 0.7) {
          const reach = o.r * 1.5;
          for (const w of words) {
            const b = w.el.getBoundingClientRect();
            if (b.bottom < o.y - reach || b.top > o.y + reach || b.right < o.x - reach - 200 || b.left > o.x + reach + 200) continue;
            if (!fill) {
              ink.setTransform(dpr, 0, 0, dpr, 0, 0);
              ink.fillStyle = "#f7f4ee";
              ink.fillRect(0, 0, box, box);
              fill = 1;
            }
            const text = w.el.dataset.under ?? w.el.textContent ?? "";
            const hot = w.el.dataset.hot !== undefined;
            ink.font = w.font;
            if ("letterSpacing" in ink) ink.letterSpacing = w.spacing === "normal" ? "0px" : w.spacing;
            ink.fillStyle = hot ? "#c03b2d" : w.color;
            if (w.bits) {
              ink.textAlign = "left";
              for (const k of w.bits) ink.fillText(k.text, b.left + k.x - o.x + half, b.top + k.y + w.rise - o.y + half);
              continue;
            }
            ink.textAlign = w.center ? "center" : "left";
            ink.fillText(text, (w.center ? (b.left + b.right) / 2 : b.left) - o.x + half, (b.top + b.bottom) / 2 + w.rise - o.y + half);
          }
          if (fill) texture(0, paper);
        }
        gl.viewport(0, 0, W, W);
        gl.uniform1f(u.uBox, W);
        gl.uniform1f(u.uR, o.r * dpr);
        gl.uniform1f(u.uT, o.t);
        gl.uniform1f(u.uStir, o.stir);
        gl.uniform1f(u.uMorph, o.morph);
        gl.uniform1f(u.uTone, o.tone);
        gl.uniform1f(u.uFlash, o.flash);
        gl.uniform1f(u.uPx, dpr);
        gl.uniform1f(u.uFill, fill);
        gl.uniform2f(u.uDir, o.dx, o.dy);
        gl.uniform2f(u.uSun, (o.x / window.innerWidth - 0.5) * -0.35, (o.y / window.innerHeight - 0.5) * -0.35);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        cv.style.transform = `translate3d(${o.x - half}px, ${o.y - half}px, 0)`;
      };
      void document.fonts.ready.then(mark);
    }

    /* ---- where it goes ---- */
    let mouse: { x: number; y: number } | null = null, moved = -1e9;
    let x = window.innerWidth / 2, y = -200, vx = 0, vy = 0, r = 0, morph = 0, tone = 0, flash = 0, stir = 0, dx = 1, dy = 0;
    let t = 0, last = performance.now(), raf = 0, passed = -1, sealed = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      if (!still) t += dt;
      const W = window.innerWidth, H = window.innerHeight;
      let scene = scenes[0];
      for (const s of scenes) if (s.getBoundingClientRect().top < H * 0.55) scene = s;
      if (!scene) return;
      const kind = scene.dataset.scene;
      const small = W < 768;
      let tx = W / 2, ty = H / 2, tr = 40, wantMorph = 0, stiff = 70, damp = 13;

      const spot = (el: Element | null) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        tx = b.left + b.width / 2;
        ty = b.top + b.height / 2;
        tr = b.width / 2;
      };

      if (kind === "lens") {
        tr = lensR();
        const idle = now - moved > 2400 || !mouse;
        const hot = scene.querySelector("[data-hot]")?.getBoundingClientRect();
        if (!idle && mouse) {
          tx = mouse.x;
          ty = mouse.y;
          stiff = 120;
          damp = 16;
        } else if (hot) {
          tx = hot.left + hot.width * (still ? 0.3 : 0.5 + 0.46 * Math.sin(t * 0.7 - 1.2));
          ty = hot.top + hot.height * (0.5 + (still ? 0 : 0.12 * Math.sin(t * 1.1)));
          stiff = 22;
          damp = 8;
        }
      } else if (kind === "read") {
        const b = scene.querySelector("[data-rail]")!.getBoundingClientRect();
        tx = b.left + b.width / 2;
        ty = Math.min(b.bottom + 30, Math.max(b.top - 30, H * 0.5));
        tr = small ? 21 : 34;
        stiff = 130;
        damp = 18;
      } else if (kind === "seal") {
        spot(scene.querySelector("[data-seal]"));
        const down = scene.dataset.down === "1";
        wantMorph = down ? 1 : 0;
        if (!down) {
          ty -= small ? 60 : 90;
          tr *= 1.12;
        }
        stiff = down ? 210 : 60;
        damp = down ? 24 : 12;
      } else if (kind === "rest") {
        let best: Element | null = null, gap = 1e9;
        for (const el of scene.querySelectorAll("[data-rest]")) {
          const b = el.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * 0.52);
          if (d < gap) [best, gap] = [el, d];
        }
        spot(best);
        scene.querySelectorAll<HTMLElement>("[data-rest]").forEach((el) => (el.parentElement!.dataset.here = el === best ? "yes" : "no"));
      } else if (kind === "stop") {
        spot(scene.querySelector("[data-stop]"));
      }

      if (still) {
        x = tx; y = ty; r = tr; morph = wantMorph; vx = vy = 0;
      } else {
        vx += ((tx - x) * stiff - vx * damp) * dt;
        vy += ((ty - y) * stiff - vy * damp) * dt;
        x += vx * dt;
        y += vy * dt;
        r += (tr - r) * (1 - Math.exp(-dt * 7));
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
      stir += (Math.min(1, speed / 1500) - stir) * (1 - Math.exp(-dt * 9));
      flash *= Math.exp(-dt * 4.5);
      tone += ((scene.dataset.tone === "pine" ? 1 : 0) - tone) * (1 - Math.exp(-dt * 12));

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
      draw?.({ r: Math.max(2, r), t, stir: still ? 0 : stir, dx, dy, morph, tone, flash, x, y });
    };

    const move = (e: PointerEvent) => {
      // Never cover the thing someone is about to press: over controls the glass goes back to the words.
      const at = e.target as Element;
      if (!at.closest?.('[data-scene="lens"]') || at.closest("header, footer, a, button")) {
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
      last = performance.now();
      raf = requestAnimationFrame(tick);
      if (gl) root.dataset.glass = "on";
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
      delete root.dataset.glass;
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-20" />;
}
