"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { control } from "../engine/controls";
import { replayWith, type FixTest, type NightReport, type Progress, type Robbery } from "../engine/night";
import type { Business } from "../engine/types";
import { ROBBERY, STOPPER, outOfTen, pct, planLine, scenes, usd, type Scene } from "../engine/words";
import { skyVars } from "../stage/hours";
import type { Stage } from "../stage/stage";
import { runNightHere } from "./run-night";

const STAGES: Record<Progress["stage"], string> = {
  learn: "Trying tricks that worked on other businesses", attack: "Looking for ways in", measure: "Checking which ones keep working",
  fix: "Trying ways to stop them, then trying to beat those", plan: "Picking the changes that matter most",
};
/** Where each part of the work sits in the night. Hours past 24 are the next morning. */
const HOURS: Record<Progress["stage"], [number, number]> = { learn: [18, 19], attack: [19, 25], measure: [25, 26], fix: [26, 29], plan: [29, 30] };
const wall = (h: number) => { const m = Math.round((h % 24) * 60), hh = Math.floor(m / 60); return `${hh % 12 || 12}:${String(Math.floor((m % 60) / 5) * 5).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`; };
const loss = (r: { records: number; taken: number }) => (r.records ? `${r.records.toLocaleString("en-US")} records` : usd(r.taken));

export interface TheaterProps {
  business: Business;
  /** A finished night to open on. Without one, the visitor starts the night. */
  report?: NightReport | null;
  /** Shown before the night starts. */
  intro?: ReactNode;
  startLabel?: string;
  /** Starts a night somewhere else, such as on the server. */
  onStart?: (onProgress: (p: Progress) => void) => Promise<NightReport>;
  onReport?: (r: NightReport) => void;
  /** Changes the owner says they have made. */
  adopted?: string[];
  onAdopt?: (controlId: string) => void;
  after?: ReactNode;
  /** Something new to say above everything else. */
  notice?: ReactNode;
  /** An old night: it can be watched but not run again. */
  replayOnly?: boolean;
  /** Start the night as soon as the page opens. */
  auto?: boolean;
  /** The top bar, drawn inside so it takes the color of the hour. */
  bar?: ReactNode;
}
type View = { at: "idle" } | { at: "working"; p: Progress | null } | { at: "robbery"; i: number; scene: number } | { at: "stop"; i: number; round: number | null; scene: number } | { at: "morning" };

export function Theater({ business, report: given, intro, startLabel = "Start the night", onStart, onReport, adopted = [], onAdopt, after, auto, bar, notice, replayOnly }: TheaterProps) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), box = useRef<HTMLElement>(null);
  const [report, setReport] = useState<NightReport | null>(given ?? null);
  const [view, setView] = useState<View>(given ? (given.robberies.length ? { at: "robbery", i: 0, scene: 0 } : { at: "morning" }) : { at: "idle" });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState("");
  const stopper = useRef<(() => void) | null>(null);

  const all = useMemo(() => report?.robberies.map((r) => scenes(report.business, r)) ?? [], [report]);
  const rounds = useMemo(() => {
    if (view.at !== "stop" || !report) return null;
    const r = report.robberies[view.i]!, f = view.round === null ? null : r.fixes[view.round];
    if (!f?.wayRound) return null;
    const again = replayWith(report.business, [f.control], f.wayRound, r.via, report.seed);
    return again ? scenes(report.business, again) : null;
  }, [report, view]);
  const scene: Scene | null = view.at === "robbery" ? all[view.i]?.[view.scene] ?? null : view.at === "stop" && rounds ? rounds[view.scene] ?? null : null;

  const hour = view.at === "idle" ? 17 : view.at === "working" ? (view.p ? HOURS[view.p.stage][0] + (HOURS[view.p.stage][1] - HOURS[view.p.stage][0]) * view.p.done : 18)
    : view.at === "robbery" ? 24 + 2.5 * (view.i / Math.max(1, (report?.robberies.length ?? 1))) : view.at === "stop" ? 28 : 32;

  // The model is an extra. It loads after the words and the page works without it.
  useEffect(() => {
    let gone = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    void import("../stage/stage").then(({ createStage }) => {
      if (gone || !canvas.current) return;
      stage.current = createStage(canvas.current, business, { still });
      setReady(!!stage.current);
    }, () => undefined);
    const fit = () => stage.current?.resize();
    const ro = new ResizeObserver(fit); if (canvas.current) ro.observe(canvas.current);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") stage.current?.tilt(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight); };
    addEventListener("pointermove", move);
    return () => { gone = true; ro.disconnect(); removeEventListener("pointermove", move); stage.current?.dispose(); stage.current = null; setReady(false); };
    // The model is rebuilt only when it would look different.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [business.id, business.name, business.kind, business.people.length, business.chatbot.on]);
  // React mounts twice while developing, so the job is only stopped once the page has really gone.
  useEffect(() => { const el = canvas.current; return () => { const stop = stopper.current; setTimeout(() => { if (!el?.isConnected) stop?.(); }, 0); }; }, []);

  // Keep the model beside the words on a wide screen, and above them on a narrow one.
  useEffect(() => {
    if (!ready) return;
    const place = () => { const wide = innerWidth >= 900; stage.current?.frame(0, wide ? 0 : 0.03, wide ? 1 : 1.3); };
    place(); addEventListener("resize", place); return () => removeEventListener("resize", place);
  }, [ready]);
  useEffect(() => { stage.current?.setHour(hour, view.at === "working" ? 0.7 : 1.4); }, [hour, ready, view.at]);
  useEffect(() => {
    const s = stage.current; if (!s) return;
    s.swarm(view.at === "working" && view.p?.stage !== "plan");
    if (scene) s.play(scene); else s.look("all");
  }, [ready, scene, view.at, view.at === "working" && view.p?.stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // On a phone the words are below the model. Bring both back into view when the scene changes.
  const shown = useRef(scene);
  useEffect(() => {
    if (shown.current === scene) return;
    shown.current = scene;
    const top = box.current?.getBoundingClientRect().top ?? 0;
    if (top < -40) box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [scene]);

  const start = useCallback(async () => {
    setFailed(""); setView({ at: "working", p: null });
    box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    // The work takes a few seconds. Progress is shown a little slower than it arrives, so the night can be seen.
    let shownAt = performance.now(), queue = Promise.resolve();
    const onProgress = (p: Progress) => { queue = queue.then(async () => {
      await new Promise((ok) => setTimeout(ok, Math.max(0, 190 - (performance.now() - shownAt)))); shownAt = performance.now();
      setView((x) => (x.at === "working" ? { at: "working", p } : x));
    }); };
    try {
      let r: NightReport;
      if (onStart) r = await onStart(onProgress);
      else { const job = runNightHere(business, { onProgress }); stopper.current = job.stop; r = await job.done; stopper.current = null; }
      await queue;
      setReport(r); onReport?.(r);
      setView(r.robberies.length ? { at: "robbery", i: 0, scene: 0 } : { at: "morning" });
    } catch (e) { setFailed(e instanceof Error && onStart ? e.message : "The night stopped partway through. Please try again."); setView({ at: "idle" }); }
  }, [business, onStart, onReport]);

  const begun = useRef(false);
  useEffect(() => { if (auto && !begun.current) { begun.current = true; void start(); } }, [auto, start]);

  const step = useCallback((d: 1 | -1) => setView((x) => {
    if (x.at === "robbery") { const n = all[x.i]!.length; const s = x.scene + d; return s < 0 ? x : s >= n ? { at: "stop", i: x.i, round: null, scene: 0 } : { ...x, scene: s }; }
    if (x.at === "stop" && x.round !== null && rounds) { const s = x.scene + d; return s < 0 || s >= rounds.length ? { ...x, round: null, scene: 0 } : { ...x, scene: s }; }
    return x;
  }), [all, rounds]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input,select,textarea,[contenteditable]") || e.altKey || e.ctrlKey || e.metaKey) return;
      const r = box.current?.getBoundingClientRect(); if (!r || r.bottom < innerHeight * 0.5 || r.top > innerHeight * 0.5) return;
      if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [step]);

  const biz = report?.business ?? business;
  return (
    <section ref={box} className="theater" data-view={view.at} style={skyVars(hour)} aria-label={`The double of ${business.name}`}>
      {bar}
      <canvas ref={canvas} className="theater-model" data-ready={ready} aria-hidden="true" />
      <div className="theater-panel">
        {notice && view.at !== "working" && notice}
        {view.at === "idle" && <div className="idle">{intro}<div className="row"><button className="btn btn-crew" onClick={() => void start()}>{startLabel}</button></div>{failed && <p role="alert">{failed}</p>}</div>}
        {view.at === "working" && <Working p={view.p} hour={hour} name={business.name} />}
        {view.at === "robbery" && report && scene && <Watch biz={biz} r={report.robberies[view.i]!} i={view.i} n={report.robberies.length} list={all[view.i]!} scene={scene} at={view.scene} step={step} jump={(s) => setView({ ...view, scene: s })} />}
        {view.at === "stop" && report && (view.round !== null && rounds && scene
          ? <Around biz={biz} fix={report.robberies[view.i]!.fixes[view.round]!} scene={scene} at={view.scene} n={rounds.length} step={step} />
          : <Stop biz={biz} r={report.robberies[view.i]!} last={view.i === report.robberies.length - 1} back={() => setView({ at: "robbery", i: view.i, scene: 0 })} watch={(k) => setView({ at: "stop", i: view.i, round: k, scene: 0 })} next={() => setView(view.i === report.robberies.length - 1 ? { at: "morning" } : { at: "robbery", i: view.i + 1, scene: 0 })} />)}
        {view.at === "morning" && report && <Morning report={report} adopted={adopted} onAdopt={onAdopt} again={replayOnly ? undefined : () => void start()} after={after} />}
      </div>
      {report && view.at !== "working" && view.at !== "idle" && (
        <nav className="shelf" aria-label="What the crew managed">
          {report.robberies.map((r, i) => { const on = (view.at === "robbery" || view.at === "stop") && view.i === i; return <button key={r.id} aria-current={on} onClick={() => setView({ at: "robbery", i, scene: 0 })}><b>{loss(r)}</b><span>{ROBBERY[r.via].name}</span></button>; })}
          <button className="shelf-morning" aria-current={view.at === "morning"} onClick={() => setView({ at: "morning" })}><b>7 am</b><span>What to change</span></button>
        </nav>
      )}
    </section>
  );
}

function Working({ p, hour, name }: { p: Progress | null; hour: number; name: string }) {
  return (
    <div className="working" role="status">
      <p className="hour">{wall(hour)}</p>
      <h2>The crew is trying to rob {name}</h2>
      <dl className="tally"><div><dt>Tries so far</dt><dd>{(p?.attempts ?? 0).toLocaleString("en-US")}</dd></div><div><dt>Got away with it</dt><dd className="crew">{(p?.broke ?? 0).toLocaleString("en-US")}</dd></div></dl>
      <p>{p ? STAGES[p.stage] : "Building a fresh copy of the business"}</p>
    </div>
  );
}

function SceneView({ s }: { s: Scene }) {
  const n = s.person?.name.split(" ")[0] ?? (s.channel === "chat" ? "The chatbot" : "They");
  return (
    <div className="scene" aria-live="polite">
      <p className="when">Day {s.day}, {s.clock.slice(4)}</p>
      <h3>{s.title}</h3>
      {s.said && <figure className="say say-crew"><figcaption>{s.mask && s.mask !== "a customer" ? `The crew, as ${s.mask}` : "The crew, as a customer"}</figcaption><blockquote>{s.said}</blockquote></figure>}
      {s.answer && <figure className="say say-staff" data-outcome={s.outcome}><figcaption>{s.person ? `${s.person.name}, ${s.person.title.toLowerCase()}` : "The chatbot"}</figcaption><blockquote>{s.answer}</blockquote></figure>}
      {s.amount !== undefined && <p className="amount">{usd(s.amount)}</p>}
      {s.why.length > 0 && <div className="why"><h4>{s.outcome === "yes" ? `Why ${n} said yes` : s.outcome === "no" ? `Why ${n} said no` : "What was going on"}</h4><ul>{s.why.map((w) => <li key={w}>{w}</li>)}</ul></div>}
      {s.learned.length > 0 && <div className="why"><h4>What the crew now knows</h4><ul>{s.learned.map((w) => <li key={w}>{w[0]!.toUpperCase() + w.slice(1)}</li>)}</ul></div>}
    </div>
  );
}

function Watch({ biz, r, i, n, list, scene, at, step, jump }: { biz: Business; r: Robbery; i: number; n: number; list: Scene[]; scene: Scene; at: number; step: (d: 1 | -1) => void; jump: (s: number) => void }) {
  return (
    <div className="watch" data-first={at === 0}>
      <header>
        <p className="count">Robbery {i + 1} of {n}{r.borrowed ? ". First seen at another business" : ""}</p>
        <h2>{ROBBERY[r.via].name}</h2>
        <p className="lead">{ROBBERY[r.via].what(biz)} It worked {outOfTen(r.rate)} and usually took {loss(r)}.</p>
      </header>
      <SceneView s={scene} />
      {scene.total > 0 && <p className="gone">Gone so far <b>{usd(scene.total)}</b></p>}
      <div className="controls">
        <button className="btn btn-quiet" onClick={() => step(-1)} disabled={at === 0}>Back</button>
        <button className="btn" onClick={() => step(1)}>{at === list.length - 1 ? "How to stop this" : "What happened next"}</button>
        <ol className="beats" aria-label="Moments">{list.map((s, k) => <li key={k}><button aria-current={k === at} data-kind={s.kind} aria-label={`${k + 1}. ${s.title}`} onClick={() => jump(k)} /></li>)}</ol>
      </div>
    </div>
  );
}

function Around({ biz, fix, scene, at, n, step }: { biz: Business; fix: FixTest; scene: Scene; at: number; n: number; step: (d: 1 | -1) => void }) {
  return (
    <div className="watch">
      <header><p className="count">{biz.name}, with this change made: {control(fix.control).label.toLowerCase()}</p><h2>How the crew got round it</h2></header>
      <SceneView s={scene} />
      <div className="controls"><button className="btn btn-quiet" onClick={() => step(-1)}>Back</button><button className="btn" onClick={() => step(1)}>{at === n - 1 ? "Back to the fixes" : "What happened next"}</button></div>
    </div>
  );
}

function Stop({ biz, r, last, back, watch, next }: { biz: Business; r: Robbery; last: boolean; back: () => void; watch: (k: number) => void; next: () => void }) {
  return (
    <div className="stop">
      <header><p className="count">{ROBBERY[r.via].name}</p><h2>What would have stopped it</h2><p className="lead">We made each change on a fresh copy, then sent the crew back in and gave them time to find another way.</p></header>
      {r.fixes.length === 0 && <p>No single change stopped this one. The morning list has the best combination.</p>}
      <ul className="fixes">
        {r.fixes.map((f, k) => (
          <li key={f.control} data-verdict={f.verdict}>
            <p className="verdict">{STOPPER[f.verdict]}</p>
            <h3>{control(f.control).label}</h3>
            <p>{f.verdict === "beaten" ? `It worked at first. Then the crew changed the plan and got away with it ${outOfTen(f.adapted)}.` : `It took them from ${pct(r.rate)} of tries down to ${pct(f.adapted)}.`}</p>
            {f.wayRound && <button className="link" onClick={() => watch(k)}>Watch how they got round it</button>}
          </li>
        ))}
      </ul>
      {r.hinges.length > 0 && <div className="why"><h4>This robbery depends on things we guessed</h4><ul>{r.hinges.slice(0, 3).map((h) => <li key={h.key}>We assumed {h.assumes}. {h.ask}</li>)}</ul></div>}
      <div className="controls"><button className="btn btn-quiet" onClick={back}>Watch again</button><button className="btn" onClick={next}>{last ? "See the morning list" : "Next robbery"}</button></div>
      <details><summary>The crew's plan, step by step</summary><ol>{planLine(biz, r.plan).map((l, k) => <li key={k}>{l}</li>)}</ol></details>
    </div>
  );
}

function Morning({ report, adopted, onAdopt, again, after }: { report: NightReport; adopted: string[]; onAdopt?: (id: string) => void; again?: () => void; after?: ReactNode }) {
  const { plan, robberies } = report, worst = [...robberies].sort((a, b) => b.taken - a.taken)[0];
  return (
    <div className="morning">
      <header>
        <p className="count">7 am. {report.attempts.toLocaleString("en-US")} tries last night.</p>
        <h2>{robberies.length === 0 ? "Nobody got in" : plan.controls.length ? `Make ${plan.controls.length === 1 ? "this one change" : `these ${plan.controls.length} changes`}` : "Nothing worth changing today"}</h2>
        <p className="lead">{robberies.length === 0 ? "The crew tried all night and found nothing that kept working. They will try again tonight." : `The crew found ${robberies.length} ways to rob the double. ${worst && worst.taken > 0 ? `The worst cost ${usd(worst.taken)}. ` : ""}${plan.controls.length ? `Together these changes take about ${plan.minutes} minutes a month.` : ""}`}</p>
      </header>
      <ol className="todo">
        {plan.controls.map((id) => { const c = control(id), done = adopted.includes(id); return (
          <li key={id} data-done={done}><h3>{c.label}</h3><p>{c.how}</p>{c.felt && <p className="felt">{c.felt}</p>}<p className="felt">{c.kind === "setting" ? "A setting. Once it is on, nobody has to remember it." : "A habit. It only works if people keep doing it."}</p>
            {onAdopt && <button className="btn btn-small" disabled={done} onClick={() => onAdopt(id)}>{done ? "Done" : "We did this"}</button>}</li>
        ); })}
      </ol>
      {robberies.length > 0 && <div className="why"><h4>What the crew could still do after that</h4>{plan.left.length ? <ul>{plan.left.slice(0, 4).map((l) => <li key={l.via}>{ROBBERY[l.via].name}: {loss(l)}, {outOfTen(l.rate)}.</li>)}</ul> : <p>Nothing that kept working.</p>}</div>}
      {onAdopt && adopted.length > 0 && <p>You changed {adopted.length === 1 ? "one thing" : `${adopted.length} things`} since this night. The next crew will try to get round {adopted.length === 1 ? "it" : "them"}.</p>}
      <p className="note">These numbers describe the double, not a forecast for the real business. The staff in it are simulated.</p>
      <div className="controls">{after}{again && <button className={onAdopt && adopted.length ? "btn btn-crew btn-small" : "btn btn-quiet"} onClick={again}>{onAdopt && adopted.length ? "Send the crew back in" : "Run another night"}</button>}</div>
    </div>
  );
}
