"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import data from "../data/front.json";
import { screen } from "./films";

/** Which film stands for which way in. */
export const FILMS = { change_bank: "phone", send_money: "coins", change_payroll: "gold", gift_cards: "card", customer_list: "lock", pay_bill: "paper", refund: "coin" } as const;
export type Film = "safe" | (typeof FILMS)[keyof typeof FILMS];
/** Where a film and its still picture are. The film can be missing while it loads. */
type Source = (f: Film) => { film?: string; still: string };
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs on every frame while the element is on or near the screen, with how far it has been scrolled through (0 to 1). */
function useScrolled(ref: React.RefObject<HTMLElement | null>, act: (through: number, el: HTMLElement) => void) {
  const now = useRef(act); now.current = act;
  useEffect(() => {
    const el = ref.current!; let id = 0, near = false, last = -1;
    const tick = () => { const r = el.getBoundingClientRect(), t = clamp(-r.top / Math.max(1, r.height - innerHeight)); if (t !== last) { last = t; now.current(t, el); } if (near) id = requestAnimationFrame(tick); };
    const eye = new IntersectionObserver(([e]) => { near = e!.isIntersecting; cancelAnimationFrame(id); if (near) id = requestAnimationFrame(tick); }, { rootMargin: "20%" });
    eye.observe(el); return () => { eye.disconnect(); cancelAnimationFrame(id); };
  }, [ref]);
}

export function Front({ source, start, startHref, nav, nightly }: { source: Source; /** Opens the tool. */ start?: () => void; startHref: string; nav?: ReactNode; /** There is a server that can run it every night. */ nightly: boolean }) {
  const Go = ({ children }: { children: ReactNode }) => <a className="go" href={startHref} onClick={start && ((e) => { e.preventDefault(); start(); })}>{children}</a>;
  return (
    <div className="front">
      <header className="top"><a className="top-name" href="#top">Stunt Double</a><nav><a className="top-how" href="#how">How it works</a>{nav}<a href={startHref} onClick={start && ((e) => { e.preventDefault(); start(); })}>Try it</a></nav></header>
      <main>
        <Reel source={source} go={<Go>Rob my business</Go>} />
        <Said text="Nobody picked a lock. They asked, and somebody helpful said yes. You will not find that by reading your own policies. So we make a copy of your business, with your people and your habits, and let software try everything on the copy." />
        <Dial />
        <section className="how" id="how">
          <h2>What you do</h2>
          <ol>
            <li><h3>Tell us how your business runs</h3><p>Who pays the bills. Who answers the phone. What a stranger can learn from your website. If you are not sure, we fill in a sensible guess and mark it.</p></li>
            <li><h3>Watch the copy get robbed</h3><p>You get every way in that kept working, with the calls and emails written out word for word and what each one cost.</p></li>
            <li><h3>Change one thing and send them back</h3><p>Each fix is tested by thieves who know about it.{nightly ? " Keep your copy and it is robbed again every night, so you hear about a new way in before anyone uses it on you." : " You only hear that something works after they have tried to beat it."}</p></li>
          </ol>
        </section>
        <section className="never">
          <h2>What it never does</h2>
          <ul>
            <li><h3>It never contacts anyone.</h3><p>No call, email or text goes to your staff, your customers or your suppliers. It all happens inside the simulation.</p></li>
            <li><h3>It never asks for passwords.</h3><p>No bank logins, no card numbers, no customer list.</p></li>
            <li><h3>It does not predict the future.</h3><p>The staff in the copy follow our own judgment of how people behave. The numbers compare risks. They are not a forecast, and not legal or insurance advice.</p></li>
          </ul>
        </section>
        <End source={source} go={<Go>Make my copy</Go>} />
      </main>
      <footer className="foot"><p>The shop on this page is made up: an owner, an office manager and one person on the shop floor. Every quote and number comes from one real run of the tool on it.</p><p>Stunt Double</p></footer>
    </div>
  );
}

const SHOWN = [...data.robberies].sort((a, b) => Object.keys(FILMS).indexOf(a.via) - Object.keys(FILMS).indexOf(b.via));
const REEL: Film[] = ["safe", ...SHOWN.map((r) => FILMS[r.via as keyof typeof FILMS])];

/** One full screen film for each way in. Scrolling moves along the timeline and melts one into the next. */
function Reel({ source, go }: { source: Source; go: ReactNode }) {
  const box = useRef<HTMLElement>(null), strip = useRef<HTMLOListElement>(null), canvas = useRef<HTMLCanvasElement>(null), films = useRef<(HTMLVideoElement | null)[]>([]);
  const [at, setAt] = useState(0), [near, setNear] = useState([0, 1]), [still, setStill] = useState(false), [drawn, setDrawn] = useState(false);
  const paused = useRef(false); paused.current = still;
  useEffect(() => { if (calm()) setStill(true); }, []);
  useEffect(() => { films.current.forEach((v, i) => { if (!v) return; if (!still && Math.abs(i - at) <= 1 && near.includes(i)) void v.play().catch(() => undefined); else v.pause(); }); }, [at, near, still]);
  useEffect(() => {
    const el = box.current!, view = calm() ? null : screen(canvas.current!); setDrawn(!!view);
    let id = 0, on = true, smooth = 0, last = 0, speed = 0, active = -1, press = 0, want = 0; const mouse: [number, number] = [0.6, 0.5], to: [number, number] = [0.6, 0.5];
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; to[0] = e.clientX / innerWidth; to[1] = 1 - e.clientY / innerHeight; want = 1; };
    const frame = (ms: number) => {
      const s = clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight)) * (REEL.length - 1);
      smooth += (s - smooth) * (calm() ? 1 : 0.16); if (Math.abs(s - smooth) < 0.0005) smooth = s;
      speed += (Math.min(1, Math.abs(smooth - last) * 14) - speed) * 0.2; last = smooth; press += (want - press) * 0.06; want *= 0.97; mouse[0] += (to[0] - mouse[0]) * 0.12; mouse[1] += (to[1] - mouse[1]) * 0.12;
      const now = Math.min(REEL.length - 1, Math.round(smooth)), low = Math.min(REEL.length - 2, Math.floor(smooth));
      if (now !== active) { active = now; setAt(now); setNear((x) => { const n = [now - 1, now, now + 1].filter((k) => k >= 0 && k < REEL.length); return n.every((k) => x.includes(k)) ? x : [...new Set([...x, ...n])]; }); }
      const v = films.current[now]; strip.current!.style.setProperty("--at", String(smooth)); strip.current!.style.setProperty("--played", String(v?.duration ? v.currentTime / v.duration : 0));
      if (view) view.draw({ from: films.current[low]!, to: films.current[low + 1]!, mix: soft(0.22, 0.78, smooth - low), speed, time: paused.current ? 0 : ms / 1000, mouse, press });
      if (on) id = requestAnimationFrame(frame);
    };
    const eye = new IntersectionObserver(([e]) => { on = e!.isIntersecting; cancelAnimationFrame(id); if (on) id = requestAnimationFrame(frame); else films.current.forEach((v) => v?.pause()); if (on && !paused.current) void films.current[Math.max(0, active)]?.play().catch(() => undefined); });
    eye.observe(el); addEventListener("pointermove", move, { passive: true });
    return () => { eye.disconnect(); cancelAnimationFrame(id); removeEventListener("pointermove", move); view?.end(); };
  }, []);
  const show = (i: number) => { const el = box.current!; scrollTo({ top: el.offsetTop + (i / (REEL.length - 1)) * (el.offsetHeight - innerHeight), behavior: calm() ? "auto" : "smooth" }); };
  return (
    <section className="reel" id="top" ref={box} style={{ ["--n" as string]: REEL.length }}>
      <div className="stage" data-drawn={drawn}>
        <div className="films" aria-hidden="true">{REEL.map((f, i) => <video key={f} ref={(v) => { films.current[i] = v; }} data-on={i === at} src={near.includes(i) ? source(f).film : undefined} poster={near.includes(i) ? source(f).still : undefined} onCanPlay={(e) => { if (!still && i === at) void e.currentTarget.play().catch(() => undefined); }} muted loop playsInline preload="auto" tabIndex={-1} />)}</div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="words">
          <div className="opening" data-on={at === 0}><h1>We rob a copy of your business, so nobody robs the real one.</h1><p>Stunt Double makes a working copy of your business and tries about a million ways to con money out of it. You see what worked, word for word, and what stops it.</p><div onFocus={() => { if (at) show(0); }}>{go}</div></div>
          {SHOWN.map((r, i) => <article key={r.via} data-on={at === i + 1}><h2>{r.name}</h2><p className="how-often">{r.loss}, {r.often}</p><blockquote><p>{r.said}</p><footer>{r.title}</footer></blockquote><p className="reply">{"\u201C"}{r.answer}{"\u201D"}</p></article>)}
        </div>
        <button className="hold" onClick={() => setStill(!still)}>{still ? "Play" : "Pause"}</button>
        <ol className="line" ref={strip} aria-label="Ways in">{REEL.map((f, i) => <li key={f} style={{ ["--i" as string]: i }}><button aria-current={i === at ? "step" : undefined} onClick={() => show(i)}><b>{i ? SHOWN[i - 1]!.name : "The safe"}</b><span>{i ? SHOWN[i - 1]!.loss : `${data.ways} ways in`}</span></button></li>)}</ol>
        <i className="head" aria-hidden="true" />
      </div>
    </section>
  );
}

/** A paragraph that lights up word by word as it is scrolled past. */
function Said({ text }: { text: string }) {
  const box = useRef<HTMLElement>(null), words = useMemo(() => text.split(" "), [text]);
  useScrolled(box, (t, el) => { const lit = calm() ? words.length : soft(0, 0.86, t) * (words.length + 1); el.querySelectorAll<HTMLElement>("p > span").forEach((s, i) => { s.style.setProperty("--lit", String(clamp(lit - i))); }); });
  return <section className="said" ref={box}><p>{words.map((w, i) => <span key={i}>{w} </span>)}</p></section>;
}

type Step = { kind: "scene"; day: number; clock: string; title: string; who?: string; said?: string; answer?: string; why?: string; amount?: number } | { kind: "rule"; day: number; head: string; label: string; before: string; after?: string; text: string };
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const story = (list: typeof data.bank.script): Step[] => list.filter((s) => s.said || s.amount).map((s) => ({ kind: "scene", day: s.day, clock: s.clock, title: s.title, who: s.who, said: s.said, answer: s.answer, why: s.why[0], amount: s.amount }));
const STEPS: Step[] = [
  ...story(data.bank.script),
  { kind: "rule", day: 30, head: "So you add a rule", label: data.beaten.label, before: data.bank.often, text: "It sounds safe. We tell the thieves about it and send them back in." },
  ...story(data.beaten.script as typeof data.bank.script),
  { kind: "rule", day: 30, head: "They got round it", label: data.beaten.label, before: data.beaten.before, after: data.beaten.after, text: "They changed the phone number on file first. When the office called to check, the thieves picked up." },
  { kind: "rule", day: 30, head: "This one held", label: data.held.label, before: data.held.before, after: data.held.after, text: "One small difference in the rule. The number on the first contract is one the thieves cannot change." },
];

/** A month as a dial. Scrolling turns it through one robbery, then through the same robbery after a fix. */
function Dial() {
  const box = useRef<HTMLElement>(null), wheel = useRef<SVGSVGElement>(null), [at, setAt] = useState(0), seen = useRef(0);
  useScrolled(box, (t) => {
    const s = t * STEPS.length - 0.5, i = Math.min(STEPS.length - 1, Math.max(0, Math.round(s))), low = Math.max(0, Math.min(STEPS.length - 1, Math.floor(s))), high = Math.min(STEPS.length - 1, low + 1), k = calm() ? Math.round(s - low) : soft(0.2, 0.8, s - low);
    const day = STEPS[low]!.day + (STEPS[high]!.day - STEPS[low]!.day) * k; wheel.current!.style.transform = `rotate(${-(day - 1) * 12}deg)`; if (i !== seen.current) { seen.current = i; setAt(i); }
  });
  const marks = useMemo(() => Array.from({ length: 150 }, (_, k) => k), []);
  return (
    <section className="dial" ref={box} style={{ ["--n" as string]: STEPS.length }}>
      <div className="dial-view">
        <h2>One robbery, day by day</h2>
        <div className="wheel" aria-hidden="true"><svg ref={wheel} viewBox="-500 -500 1000 1000">{marks.map((k) => { const day = k / 5 + 1, big = k % 5 === 0; return <g key={k} transform={`rotate(${k * 2.4})`}><line y1={-499} y2={big ? -470 : -486} data-big={big} />{big && <text y={-452}>{day}</text>}</g>; })}</svg><i /></div>
        <ol className="steps">{STEPS.map((s, i) => <li key={i} data-on={i === at} data-kind={s.kind}>
          {s.kind === "scene" ? <>
            <p className="tick">Day {s.day}, {s.clock}</p><h3>{s.title}</h3>
            {s.amount !== undefined && <p className="gone">{usd(s.amount)}</p>}
            {s.said && <p className="they">{s.said}</p>}{s.answer && <p className="we"><b>{s.who}</b> {s.answer}</p>}{s.why && <p className="because">{s.why}</p>}
          </> : <><p className="tick">{s.head}</p><h3 className="rule">{s.label}</h3><p className="odds"><span><b>{s.before}</b> of tries worked before</span>{s.after && <span data-held={i === STEPS.length - 1}><b>{s.after}</b> after</span>}</p><p className="because">{s.text}</p></>}
        </li>)}</ol>
      </div>
    </section>
  );
}

function End({ source, go }: { source: Source; go: ReactNode }) {
  const v = useRef<HTMLVideoElement>(null), [near, setNear] = useState(false);
  useEffect(() => { const eye = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { setNear(true); if (!calm()) void v.current?.play().catch(() => undefined); } else v.current?.pause(); }, { rootMargin: "40%" }); eye.observe(v.current!); return () => eye.disconnect(); }, []);
  return <section className="end"><video ref={v} src={near ? source("safe").film : undefined} poster={near ? source("safe").still : undefined} muted loop playsInline autoPlay={near && !calm()} aria-hidden="true" tabIndex={-1} /><div><h2>Get robbed tonight. Lose nothing.</h2>{go}</div></section>;
}
