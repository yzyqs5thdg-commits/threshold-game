"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { control } from "../engine/controls";
import { replayWith, type FixTest, type NightReport, type Progress, type Robbery } from "../engine/night";
import type { Business } from "../engine/types";
import { ROBBERY, STOPPER, outOfTen, pct, scenes, usd, type Scene } from "../engine/words";
import { runNightHere } from "./run-night";

const STAGES: Record<Progress["stage"], string> = {
  learn: "Trying tricks that worked on other businesses", attack: "Looking for ways in", measure: "Checking which ones keep working",
  fix: "Trying ways to stop them, then trying to beat those", plan: "Picking the changes that matter most",
};
/** How much of the wait each stage takes, so the bar moves evenly. */
const SHARE: Record<Progress["stage"], [number, number]> = { learn: [0, 4], attack: [4, 40], measure: [40, 48], fix: [48, 94], plan: [94, 100] };
const loss = (r: { records: number; taken: number }) => (r.records ? `${r.records.toLocaleString("en-US")} records` : usd(r.taken));

export interface NightViewProps {
  business: Business;
  /** A finished night to show. Without one, the owner starts it. */
  report?: NightReport | null;
  startLabel?: string;
  /** Starts a night somewhere else, such as on the server. */
  onStart?: (onProgress: (p: Progress) => void) => Promise<NightReport>;
  onReport?: (r: NightReport) => void;
  /** Changes the owner says they have made. */
  adopted?: string[];
  onAdopt?: (controlId: string) => void;
  after?: ReactNode;
  notice?: ReactNode;
  /** An old night: it can be read but not run again. */
  readOnly?: boolean;
  /** Start as soon as the page opens. */
  auto?: boolean;
  bar?: ReactNode;
}

export function NightView({ business, report: given, startLabel = "Start", onStart, onReport, adopted = [], onAdopt, after, auto, bar, notice, readOnly }: NightViewProps) {
  const [report, setReport] = useState<NightReport | null>(given ?? null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState("");
  const box = useRef<HTMLElement>(null), stopper = useRef<(() => void) | null>(null);
  // React mounts twice while developing, so the job is only stopped once the page has really gone.
  useEffect(() => { const el = box.current; return () => { setTimeout(() => { if (!el?.isConnected) stopper.current?.(); }, 0); }; }, []);

  const start = useCallback(async () => {
    setFailed(""); setProgress(null); setBusy(true); scrollTo(0, 0);
    try {
      let r: NightReport;
      if (onStart) r = await onStart(setProgress);
      else { const job = runNightHere(business, { onProgress: setProgress }); stopper.current = job.stop; r = await job.done; stopper.current = null; }
      setReport(r); onReport?.(r);
    } catch (e) { setFailed(e instanceof Error && onStart ? e.message : "It stopped partway through. Please try again."); }
    setBusy(false);
  }, [business, onStart, onReport]);
  const begun = useRef(false);
  useEffect(() => { if (auto && !begun.current) { begun.current = true; void start(); } }, [auto, start]);

  const again = !readOnly && !busy && <button className={onAdopt && adopted.length ? "btn btn-main" : "btn"} onClick={() => void start()}>{report ? "Run it again" : startLabel}</button>;
  return (
    <section ref={box} className="page" aria-busy={busy}>
      {bar}
      {!busy && notice}
      {busy ? <Working name={business.name} p={progress} /> : report ? <Results report={report} adopted={adopted} onAdopt={onAdopt} actions={<>{after}{again}</>} /> : <header><h1>{business.name}</h1><p className="lead">Nobody has tried to rob this copy yet.</p><div className="row">{again}</div></header>}
      {failed && <p className="problem" role="alert">{failed}</p>}
    </section>
  );
}

function Working({ name, p }: { name: string; p: Progress | null }) {
  const [from, to] = p ? SHARE[p.stage] : [0, 0], done = p ? from + (to - from) * p.done : 0;
  return (
    <div role="status" className="working">
      <h1>Trying to rob {name}</h1>
      <progress max={100} value={done}>{Math.round(done)}%</progress>
      <p className="lead">{p ? STAGES[p.stage] : "Building a copy of the business"}</p>
      <dl><div><dt>Tries</dt><dd>{(p?.attempts ?? 0).toLocaleString("en-US")}</dd></div><div><dt>Got away with it</dt><dd>{(p?.broke ?? 0).toLocaleString("en-US")}</dd></div></dl>
    </div>
  );
}

function Results({ report, adopted, onAdopt, actions }: { report: NightReport; adopted: string[]; onAdopt?: (id: string) => void; actions: ReactNode }) {
  const { plan, robberies, business } = report, worst = [...robberies].sort((a, b) => b.taken - a.taken)[0];
  return (
    <>
      <header>
        <p className="over">{business.name}</p>
        <h1>{robberies.length === 0 ? "Nobody got in" : `${robberies.length} ${robberies.length === 1 ? "way" : "ways"} to rob this business`}</h1>
        <p className="lead">{robberies.length === 0 ? `After ${report.attempts.toLocaleString("en-US")} tries, nothing kept working.` : `Found in ${report.attempts.toLocaleString("en-US")} tries on a simulated copy.${worst && worst.taken > 0 ? ` The worst one took ${usd(worst.taken)}.` : ""}`}</p>
        <div className="row">{actions}</div>
      </header>

      {plan.controls.length > 0 && (
        <section>
          <h2>What to change first</h2>
          <p>Together these take about {plan.minutes} minutes a month.</p>
          <ol className="todo">{plan.controls.map((id) => { const c = control(id), done = adopted.includes(id); return (
            <li key={id} data-done={done}><div><h3>{c.label}</h3><p>{c.how}</p><p className="soft">{c.kind === "setting" ? "A setting. Turn it on once." : "A habit. It works only if people keep doing it."}{c.felt ? ` ${c.felt}` : ""}</p></div>
              {onAdopt && <button className="btn" disabled={done} onClick={() => onAdopt(id)}>{done ? "Done" : "We did this"}</button>}</li>); })}</ol>
          {onAdopt && adopted.length > 0 && <p>You changed {adopted.length === 1 ? "one thing" : `${adopted.length} things`} since this run. Run it again to see if anyone gets round {adopted.length === 1 ? "it" : "them"}.</p>}
          <h3>What would still work after all that</h3>
          {plan.left.length ? <ul className="dots">{plan.left.slice(0, 4).map((l) => <li key={l.via}>{ROBBERY[l.via].name}: {loss(l)}, {outOfTen(l.rate)}</li>)}</ul> : <p>Nothing that kept working.</p>}
        </section>
      )}

      {robberies.length > 0 && (
        <section>
          <h2>How they got in</h2>
          <p>Open one to read what was said and what stops it.</p>
          <ul className="robberies">{robberies.map((r, i) => <li key={r.id}><Break report={report} r={r} open={i === 0} /></li>)}</ul>
        </section>
      )}
      <p className="soft">The staff in the copy are simulated, using our own judgment of how people behave. These numbers compare risks. They do not forecast what will happen to the real business. Not legal or insurance advice.</p>
    </>
  );
}

function Break({ report, r, open }: { report: NightReport; r: Robbery; open: boolean }) {
  const [shown, setShown] = useState(open), b = report.business;
  return (
    <details open={open} onToggle={(e) => { if (e.currentTarget.open) setShown(true); }}>
      <summary><span className="name">{ROBBERY[r.via].name}</span><span>{outOfTen(r.rate)}</span><b>{loss(r)}</b></summary>
      {shown && <div className="inside">
        <p className="lead">{ROBBERY[r.via].what(b)}{r.borrowed ? " This trick was first seen at another business." : ""}</p>
        <Script b={b} r={r} />
        <h3>What we tried to stop it</h3>
        {r.fixes.length === 0 ? <p>No single change stopped this one. The list above has the best combination.</p> : <ul className="fixes">{r.fixes.map((f) => <Fix key={f.control} report={report} r={r} f={f} />)}</ul>}
        {r.hinges.length > 0 && <><h3>Check these, because we guessed</h3><ul className="dots">{r.hinges.slice(0, 3).map((h) => <li key={h.key}>We assumed {h.assumes}. {h.ask}</li>)}</ul></>}
      </div>}
    </details>
  );
}

function Fix({ report, r, f }: { report: NightReport; r: Robbery; f: FixTest }) {
  const [open, setOpen] = useState(false);
  const round = useMemo(() => (open && f.wayRound ? replayWith(report.business, [f.control], f.wayRound, r.via, report.seed) : null), [open, f, r, report]);
  return (
    <li data-verdict={f.verdict}>
      <h4>{control(f.control).label}</h4>
      <p><b className="verdict">{STOPPER[f.verdict]}.</b> {f.verdict === "beaten" ? `They changed the plan and it worked ${outOfTen(f.adapted)}.` : `It worked in ${pct(r.rate)} of tries before, ${pct(f.adapted)} after.`} {f.wayRound && <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide how" : "Read how they got round it"}</button>}</p>
      {round && <Script b={report.business} r={round} />}
    </li>
  );
}

/** The whole robbery as a written exchange, top to bottom. */
function Script({ b, r }: { b: Business; r: Pick<Robbery, "replay" | "via"> }) {
  const list = useMemo(() => scenes(b, r), [b, r]);
  return <ol className="script">{list.map((s, k) => <Line key={k} s={s} />)}</ol>;
}
function Line({ s }: { s: Scene }) {
  const who = s.person ? `${s.person.name}, ${s.person.title.toLowerCase()}` : "The chatbot";
  return (
    <li data-kind={s.kind}>
      <p className="when">Day {s.day}, {s.clock.slice(4)}</p>
      <div>
        <h4>{s.title}{s.amount !== undefined && <b> {usd(s.amount)}</b>}</h4>
        {s.said && <p className="them"><span>The thieves</span>{s.said}</p>}
        {s.answer && <p className="us"><span>{who}</span>{s.answer}</p>}
        {s.why.length > 0 && <p className="soft">{s.outcome === "no" ? "Why it was refused" : s.outcome === "yes" ? "Why it worked" : "What was going on"}: {s.why.join(" ")}</p>}
        {s.learned.length > 0 && <p className="soft">They now know: {s.learned.join(", ")}.</p>}
      </div>
    </li>
  );
}
