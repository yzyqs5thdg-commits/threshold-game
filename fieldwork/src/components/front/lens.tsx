"use client";

import { useEffect, useRef } from "react";

/**
 * Two layers of the same huge type. On top, what the chatbot said. Underneath, what is true.
 * A drop of glass follows the pointer and shows the lower layer through it.
 * Drawn with plain WebGL: the type is painted to textures, the glass is a distance field.
 * Without WebGL the canvas is replaced by the same two layers in CSS with a round cut-out.
 */

export type Layers = { lie: readonly string[]; truth: readonly string[] };

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uP; uniform vec2 uQ; uniform float uR; uniform float uT; uniform float uStir; uniform float uMix; uniform float uPx;
uniform sampler2D uLie; uniform sampler2D uTruthA; uniform sampler2D uTruthB;

const vec3 INK = vec3(.082,.125,.110); const vec3 PINE = vec3(.059,.365,.302); const vec3 PAPER = vec3(.969,.957,.933);
const vec3 PAPER2 = vec3(.937,.914,.875); const vec3 MINT = vec3(.498,.816,.741); const vec3 RED = vec3(.753,.231,.176); const vec3 GOLD = vec3(.690,.514,.153);

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(7.1,3.7); a*=.5; } return s; }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }

float glass(vec2 p){
  vec2 d = p-uP; float ang = atan(d.y,d.x);
  float wob = (sin(ang*3.+uT*1.7)+sin(ang*5.-uT*2.3)*.6)*uR*.018*(1.+uStir*3.);
  float a = length(d)-uR+wob;
  float b = length(p-uQ)-uR*.5;
  return smin(a,b,uR*.55+1.);
}
vec4 tex(sampler2D s, vec2 p){ return texture2D(s, vec2(p.x/uRes.x, p.y/uRes.y)); }

vec3 lie(vec2 p){
  vec2 q = p/uRes.y;
  float f = fbm(q*1.9+vec2(uT*.035,-uT*.02)+fbm(q*2.6-uT*.03)*1.1);
  vec3 bg = mix(INK*.72, mix(INK,PINE,.85), smoothstep(.38,.86,f));
  vec4 t = tex(uLie,p);
  vec3 c = mix(bg, PAPER, t.r);
  return mix(c, MINT, t.g);
}
// m picks between the old and the new statement while they dissolve into each other.
vec3 truth(vec2 p, float m){
  vec4 t = tex(uTruthA,p);
  if (m < 1.) t = mix(tex(uTruthB,p), t, m);
  return mix(mix(PAPER, INK, t.r), RED, t.g);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  float d = glass(p);
  float e = 1.5*uPx;
  vec2 n = normalize(vec2(glass(p+vec2(e,0.))-glass(p-vec2(e,0.)), glass(p+vec2(0.,e))-glass(p-vec2(0.,e)))+1e-5);
  vec3 outside = vec3(0.), inside = vec3(0.);

  // Outside: the type is dragged a little toward the glass, and the glass throws light on it.
  if (d > -uPx) {
  float pull = exp(-max(d,0.)/(uR*.2+1.));
  outside = lie(p + n*pull*uR*.09);
  outside += MINT*pull*.09;
  outside *= 1.-.45*exp(-max(d-4.*uPx,0.)/(uR*.10+1.))*smoothstep(-.2,.9,dot(n,vec2(.5,.85)));
  }

  // Inside: thick at the rim, flat in the middle, colors split where it bends.
  if (d < uPx) {
  float depth = clamp(-d/(uR*.30+1.),0.,1.);
  float bend = pow(1.-depth,2.4);
  vec2 c0 = uP + (p-uP)*.96;
  vec2 off = -n*bend*uR*.30;
  float m = uMix > 0. ? smoothstep(uMix*1.3-.3, uMix*1.3, fbm(p/uRes.y*5.)) : 1.;
  vec3 a = truth(c0+off*.975,m), b = truth(c0+off*1.03,m);
  inside = vec3(a.r, mix(a.g,b.g,.5), b.b);
  inside = mix(inside, inside*vec3(.86,.93,.90), bend);
  float lit = max(dot(n,normalize(vec2(-.55,-.8))),0.);
  float back = max(dot(n,normalize(vec2(.55,.8))),0.);
  inside += pow(bend,2.)*pow(lit,3.)*.55;
  inside = mix(inside, MINT, pow(bend,3.)*pow(back,2.)*.55);
  inside = mix(inside, GOLD, pow(bend,5.)*(1.-lit)*.18);
  vec2 sp = p-(uP+vec2(-.42,-.5)*uR); 
  inside += .55*smoothstep(uR*.13,0.,length(sp*vec2(.62,1.25)))*step(uR,uRes.y*.6);
  }

  vec3 col = mix(inside, outside, smoothstep(-1.*uPx,1.*uPx,d));
  col += (hash(p+fract(uT)*91.)-.5)*.028;
  gl_FragColor = vec4(col,1.);
}`;

function paint(lines: readonly string[], w: number, h: number, size: number, x: number, y: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  g.textBaseline = "alphabetic";
  lines.forEach((raw, i) => {
    const hot = raw.startsWith("*");
    g.font = `${hot ? "italic " : ""}400 ${size}px "Newsreader Variable", Georgia, serif`;
    if ("letterSpacing" in g) g.letterSpacing = `${-size * 0.035}px`;
    // Red channel: plain type. Green channel: the words in question.
    g.fillStyle = hot ? "#0f0" : "#f00";
    g.fillText(hot ? raw.slice(1) : raw, x, y + size * 0.72 + i * size * 0.86);
  });
  return c;
}

/** One type size that fits every line of both layers. */
function fit(all: readonly string[], rows: number, w: number, h: number, roomY: number): number {
  const g = document.createElement("canvas").getContext("2d")!;
  let widest = 1;
  for (const raw of all) {
    const hot = raw.startsWith("*");
    g.font = `${hot ? "italic " : ""}400 100px "Newsreader Variable", Georgia, serif`;
    if ("letterSpacing" in g) g.letterSpacing = "-3.5px";
    widest = Math.max(widest, g.measureText(hot ? raw.slice(1) : raw).width);
  }
  return Math.min((w / widest) * 100, (h * roomY) / (rows * 0.86));
}

export function Lens({
  items,
  index,
  flood,
  roomY = 0.66,
  centerY = 0.47,
  smallY = 0.4,
  label,
  className = "",
}: {
  items: readonly Layers[];
  index: number;
  /** Fill the whole stage with the true layer. */
  flood: boolean;
  roomY?: number;
  centerY?: number;
  /** The same as centerY, on a phone. */
  smallY?: number;
  label: string;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ index, flood });
  useEffect(() => {
    live.current = { index, flood };
  }, [index, flood]);

  useEffect(() => {
    const el = host.current!;
    const cv = canvas.current!;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!gl) {
      el.dataset.plain = "true";
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--lx", `${e.clientX - r.left}px`);
        el.style.setProperty("--ly", `${e.clientY - r.top}px`);
      };
      el.addEventListener("pointermove", move);
      return () => el.removeEventListener("pointermove", move);
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: u("uRes"), p: u("uP"), q: u("uQ"), r: u("uR"), t: u("uT"), stir: u("uStir"), mix: u("uMix"), px: u("uPx") };
    const tex = [gl.createTexture(), gl.createTexture(), gl.createTexture()];
    ["uLie", "uTruthA", "uTruthB"].forEach((n, i) => gl.uniform1i(u(n), i));
    const upload = (slot: number, src: HTMLCanvasElement) => {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, tex[slot]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    let W = 0, H = 0, dpr = 1, size = 0, padX = 0, top = 0, hotX = 0, hotW = 0, hotRow = 1;
    let quality = 1; // lowered when the graphics chip cannot keep up
    let shown = live.current.index;
    const layer = (i: number, which: "lie" | "truth") => paint(items[i][which], W, H, size, padX, top);
    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75) * quality;
      W = Math.max(2, Math.round(el.clientWidth * dpr));
      H = Math.max(2, Math.round(el.clientHeight * dpr));
      cv.width = W;
      cv.height = H;
      gl.viewport(0, 0, W, H);
      padX = (el.clientWidth < 640 ? 16 : Math.max(24, el.clientWidth * 0.028)) * dpr;
      const rows = Math.max(...items.map((it) => it.lie.length));
      size = fit(items.flatMap((it) => [...it.lie, ...it.truth]), rows, W - padX * 2, H, roomY);
      top = H * (el.clientWidth < 640 ? smallY : centerY) - (rows * size * 0.86) / 2;
      upload(0, layer(shown, "lie"));
      upload(1, layer(shown, "truth"));
      upload(2, layer(shown, "truth"));
    };

    /** Where the disputed words sit, so the idle glass knows what to pass over. */
    const findHot = () => {
      const lines = items[shown].truth;
      hotRow = Math.max(0, lines.findIndex((l) => l.startsWith("*")));
      const g = document.createElement("canvas").getContext("2d")!;
      g.font = `italic 400 ${size}px "Newsreader Variable", Georgia, serif`;
      hotW = g.measureText(lines[hotRow].slice(1)).width * 0.94;
      hotX = padX;
    };

    // The glass. Position and size are springs, so it has weight.
    const rest = () => Math.min(size * 0.98, Math.min(W, H) * 0.3);
    const full = () => Math.hypot(W, H) * 1.15;
    let px = 0, py = 0, vx = 0, vy = 0, qx = 0, qy = 0, r = 0, mix = 0, stir = 0;
    let aim: { x: number; y: number } | null = null;
    let lastMove = -1e9;
    let swap: "none" | "opening" | "mixing" = "none";
    let opening = !still; // the page starts fully open on the truth and closes to a lens
    let raf = 0, visible = true, before = performance.now(), clock = 0, ready = false;

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      aim = { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr };
      lastMove = performance.now();
    };

    let slow = 0, frames = 0;
    const frame = (now: number) => {
      raf = 0;
      if (now - before > 26) slow++;
      if (++frames === 45) {
        if (slow > 28 && quality > 0.5) {
          const was = dpr;
          quality *= 0.75;
          layout();
          const k = dpr / was;
          px *= k; py *= k; qx *= k; qy *= k; r *= k; vx *= k; vy *= k;
          if (aim) aim = { x: aim.x * k, y: aim.y * k };
        }
        frames = slow = 0;
      }
      const dt = Math.min(0.04, (now - before) / 1000);
      before = now;
      if (!still) clock += dt;
      const want = live.current;
      if (want.index !== shown && swap === "none") {
        upload(2, layer(want.index, "truth"));
        mix = 0;
        swap = "opening";
      }

      const idle = now - lastMove > 2600;
      findHot();
      const hotY = top + size * (0.86 * hotRow + 0.5);
      const tx = aim && !idle ? aim.x : hotX + hotW * (still ? 0.4 : 0.5 + 0.5 * Math.sin(clock * 0.55 - 0.4));
      const ty = aim && !idle ? aim.y : still ? hotY : hotY + Math.sin(clock * 0.83) * size * 0.28;
      const k = idle ? 14 : 95, c = idle ? 8 : 15;
      vx += ((tx - px) * k - vx * c) * dt;
      vy += ((ty - py) * k - vy * c) * dt;
      px += vx * dt;
      py += vy * dt;
      const lag = 1 - Math.exp(-dt * 6.5);
      qx += (px - qx) * lag;
      qy += (py - qy) * lag;
      stir += (Math.min(1, Math.hypot(vx, vy) / (W * 1.4)) - stir) * (1 - Math.exp(-dt * 5));

      const open = want.flood || swap !== "none" || opening;
      const target = open ? full() : rest();
      if (still) r = target;
      else r += (target - r) * (1 - Math.exp(-dt * (open ? 4.6 : 3.4)));
      if (opening && clock > 0.75) opening = false;
      if (swap === "opening" && r > full() * 0.8) {
        swap = "mixing";
        shown = want.index;
        upload(0, layer(shown, "lie"));
        upload(2, layer(shown, "truth"));
      }
      if (swap === "mixing") {
        mix = still ? 1 : Math.min(1, mix + dt * 1.7);
        if (mix >= 1) {
          upload(1, layer(shown, "truth"));
          mix = 0;
          swap = "none";
        }
      }

      gl.uniform2f(U.res, W, H);
      gl.uniform2f(U.p, px, py);
      gl.uniform2f(U.q, qx, qy);
      gl.uniform1f(U.r, r);
      gl.uniform1f(U.t, clock);
      gl.uniform1f(U.stir, still ? 0 : stir);
      gl.uniform1f(U.mix, mix);
      gl.uniform1f(U.px, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (ready && visible && !raf) {
        before = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    let gone = false;
    void Promise.all([
      document.fonts.load('400 100px "Newsreader Variable"'),
      document.fonts.load('italic 400 100px "Newsreader Variable"'),
    ]).finally(() => {
      if (gone) return;
      layout();
      px = qx = W * 0.62;
      py = qy = H * centerY;
      r = still ? rest() : full();
      ready = true;
      el.dataset.ready = "true";
      wake();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    seen.observe(el);
    const sized = new ResizeObserver(() => ready && layout());
    sized.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
    };
  }, [items, roomY, centerY, smallY]);

  const item = items[index];
  const plain = (lines: readonly string[], hot: string) =>
    lines.map((l) => (
      <span key={l} className={`block ${l.startsWith("*") ? `italic ${hot}` : ""}`}>
        {l.replace(/^\*/, "")}
      </span>
    ));
  return (
    <div ref={host} className={`lens-host ${className}`} role="img" aria-label={label}>
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <div className="lens-plain bg-ink text-paper" aria-hidden="true">
        {plain(item.lie, "text-mint")}
      </div>
      <div className={`lens-plain lens-plain-top bg-paper text-ink ${flood ? "is-open" : ""}`} aria-hidden="true">
        {plain(item.truth, "text-red")}
      </div>
    </div>
  );
}
