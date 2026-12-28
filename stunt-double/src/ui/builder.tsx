"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { JOBS, KINDS, QUESTIONS, businessSchema, dropPerson, giveJob, known, newPerson, newSupplier, readFact, rekind, starter, writeFact } from "../engine/build";
import { ROLES, type Business, type FactKey } from "../engine/types";
import { Model } from "./model";
import { skyVars } from "../stage/hours";

/** One thing found on the business's own website, with where it was found. */
export interface Seen { key: FactKey; value: boolean; says: string; page: string; excerpt: string }
export interface SiteReading { ok: boolean; message?: string; name?: string; pages: number; seen: Seen[] }

const STEPS = ["The business", "The people", "The money", "What strangers see", "House rules"] as const;
/** Evening falls as the owner answers. These hours skip the few where neither light nor dark text reads well. */
export const DUSK = [17, 17.5, 19.3, 19.8, 20.6] as const;
const LOOKS = ["all", "office", "bank", "chat", "all"] as const;

export interface BuilderProps {
  initial?: Business;
  bar?: ReactNode;
  doneLabel: string;
  onDone: (b: Business) => void;
  /** Kept up to date as the owner answers, so nothing is lost on a reload. */
  onChange?: (b: Business) => void;
  /** Reads the business's website. Only where there is a server to do it. */
  readSite?: (url: string) => Promise<SiteReading>;
  busy?: boolean;
  /** Something the server said was wrong. */
  problem?: string;
}

export function Builder({ initial, bar, doneLabel, onDone, onChange, readSite, busy, problem: told }: BuilderProps) {
  const [b, setB] = useState<Business>(() => initial ?? starter("shop"));
  const [at, setAt] = useState(0);
  const [problem, setProblem] = useState("");
  const top = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const change = (next: Business) => { setB(next); setProblem(""); onChange?.(next); };
  const go = (k: number) => { moved.current = true; setAt(k); };
  useEffect(() => { if (moved.current) { top.current?.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: "smooth" }); } }, [at]);
  const finish = () => {
    const r = businessSchema.safeParse(b);
    if (r.success) { onDone(r.data as Business); return; }
    const where = r.error.issues[0]!, first = String(where.path[0] ?? "");
    setProblem(first === "people" ? "Someone is missing a name or a job title." : first === "suppliers" ? "A supplier is missing a name or a bill amount." : first === "name" ? "Give the business a name. A made-up one is fine." : where.message);
    go(first === "people" ? 1 : ["suppliers", "cash", "order", "customers"].includes(first) ? 2 : 0);
  };
  const k = known(b), last = at === STEPS.length - 1;
  return (
    <section className="theater builder" data-view="build" style={skyVars(DUSK[at]!)}>
      {bar}
      <Model business={b} hour={DUSK[at]!} look={LOOKS[at]!} />
      <div className="theater-panel">
        <ol className="where" aria-label="Steps">{STEPS.map((s, i) => <li key={s}><button aria-current={i === at ? "step" : undefined} onClick={() => go(i)}>{s}</button></li>)}</ol>
        {(problem || told) && <p className="problem" role="alert">{problem || told}</p>}
        <div className="form" key={at}>
          {at === 0 && <About b={b} set={change} head={top} readSite={readSite} />}
          {at === 1 && <People b={b} set={change} head={top} />}
          {at === 2 && <Money b={b} set={change} head={top} />}
          {at === 3 && <Outside b={b} set={change} head={top} />}
          {at === 4 && <House b={b} set={change} head={top} />}
        </div>
        <div className="controls">
          {at > 0 && <button className="btn btn-quiet" onClick={() => go(at - 1)}>Back</button>}
          {!last && <button className="btn" onClick={() => go(at + 1)}>Next</button>}
          {last ? <button className="btn btn-crew" onClick={finish} disabled={busy}>{doneLabel}</button> : <button className="link" onClick={finish} disabled={busy}>Guess the rest</button>}
        </div>
        <p className="note">{k.told === 0 ? "Everything is still a guess." : `You have told us ${k.told} of ${k.asked} things.`} Anything you skip is guessed, and each robbery will say which guesses it rests on.</p>
      </div>
    </section>
  );
}

type Part = { b: Business; set: (b: Business) => void; head: React.RefObject<HTMLHeadingElement | null> };
const Head = ({ r, children, sub }: { r: Part["head"]; children: ReactNode; sub: ReactNode }) => <header><h1 ref={r} tabIndex={-1}>{children}</h1><p className="lead">{sub}</p></header>;

function Text({ label, value, onChange, max = 60, hint }: { label: string; value: string; onChange: (v: string) => void; max?: number; hint?: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} value={value} maxLength={max} autoComplete="off" onChange={(e) => onChange(e.target.value.replace(/[<>{}"]/g, ""))} />{hint && <p>{hint}</p>}</div>;
}
/** A whole number, typed freely and tidied when the owner moves on. */
function Num({ label, value, onChange, min = 0, max, money, hint }: { label: string; value: number; onChange: (v: number) => void; min?: number; max: number; money?: boolean; hint?: string }) {
  const id = useId(), [typing, setTyping] = useState<string | null>(null);
  return (
    <div className="field"><label htmlFor={id}>{label}</label>
      <span className={money ? "money" : undefined}><input id={id} inputMode="numeric" value={typing ?? value.toLocaleString("en-US")} onFocus={(e) => { setTyping(String(value)); const el = e.target; requestAnimationFrame(() => el.select()); }}
        onChange={(e) => { const t = e.target.value.replace(/[^\d]/g, "").slice(0, 9); setTyping(t); if (t) onChange(Math.min(max, Math.max(min, Number(t)))); }} onBlur={() => setTyping(null)} /></span>{hint && <p>{hint}</p>}</div>
  );
}
function Choice<T,>({ ask, why, options, value, onChange }: { ask: string; why?: string; options: { label: string; value: T }[]; value: T | null; onChange: (v: T | null) => void }) {
  const id = useId();
  return (
    <fieldset className="choice"><legend>{ask}</legend>{why && <p>{why}</p>}
      <div>{[...options, { label: "Not sure", value: null }].map((o, i) => <label key={i}><input type="radio" name={id} checked={Object.is(value, o.value)} onChange={() => onChange(o.value)} /><span>{o.label}</span></label>)}</div>
    </fieldset>
  );
}
const Fact = ({ b, set, k, ask, why, yes = "Yes", no = "No" }: { b: Business; set: (b: Business) => void; k: FactKey; ask: string; why?: string; yes?: string; no?: string }) => <Choice ask={ask} why={why} options={[{ label: yes, value: true }, { label: no, value: false }]} value={b.source[k] ? (readFact(b, k) as boolean) : null} onChange={(v) => set(writeFact(b, k, v))} />;

function About({ b, set, head, readSite }: Part & { readSite?: BuilderProps["readSite"] }) {
  return (
    <>
      <Head r={head} sub="We will build a small working copy of it. The real one is never touched.">What kind of business is it?</Head>
      <fieldset className="kinds"><legend className="sr">Kind of business</legend>{KINDS.map((k) => <label key={k.id}><input type="radio" name="kind" checked={b.kind === k.id} onChange={() => set(rekind(b, k.id))} /><span>{k.label}</span></label>)}</fieldset>
      <Text label="What is it called?" value={b.name} onChange={(name) => set({ ...b, name })} hint="It goes on the sign. A made-up name works just as well." />
      {readSite && <Site b={b} set={set} readSite={readSite} />}
    </>
  );
}

function Site({ b, set, readSite }: { b: Business; set: (b: Business) => void; readSite: NonNullable<BuilderProps["readSite"]> }) {
  const id = useId(), [url, setUrl] = useState(b.domain), [busy, setBusy] = useState(false), [got, setGot] = useState<SiteReading | null>(null);
  const read = async () => {
    setBusy(true); setGot(null);
    try {
      const r = await readSite(url); setGot(r);
      if (r.ok) set({ ...r.seen.reduce((x, s) => (x.source[s.key] === "told" ? x : writeFact(x, s.key, s.value, "seen")), b), domain: url.replace(/^https?:\/\//, "").replace(/\/.*$/, "").slice(0, 120), name: b.name === "Your business" && r.name ? r.name.replace(/[<>{}"]/g, "").slice(0, 60) : b.name });
    } catch { setGot({ ok: false, message: "We could not read that site. You can answer the questions by hand instead.", pages: 0, seen: [] }); }
    setBusy(false);
  };
  return (
    <form className="site" onSubmit={(e) => { e.preventDefault(); if (url.trim()) void read(); }}>
      <div className="field"><label htmlFor={id}>Its website, if you want us to look</label><span className="pair"><input id={id} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourbusiness.com" inputMode="url" autoComplete="url" /><button className="btn btn-small" disabled={busy || !url.trim()}>{busy ? "Reading" : "Read it"}</button></span>
        <p>We read a few public pages, the way the crew would, and fill in what they give away.</p></div>
      <div role="status">{got && !got.ok && <p>{got.message}</p>}
        {got?.ok && <><p>{got.seen.length ? `We read ${got.pages} page${got.pages === 1 ? "" : "s"} and filled in ${got.seen.length} thing${got.seen.length === 1 ? "" : "s"}. Change any that are wrong.` : `We read ${got.pages} page${got.pages === 1 ? "" : "s"} and found nothing that gives much away.`}</p>
          <ul className="seen">{got.seen.map((s) => <li key={s.key}><b>{s.says}</b>{s.excerpt && <q>{s.excerpt}</q>}<span>{s.page}</span></li>)}</ul></>}
      </div>
    </form>
  );
}

function People({ b, set, head }: Part) {
  const edit = (id: string, p: Partial<Business["people"][number]>) => set({ ...b, people: b.people.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  return (
    <>
      <Head r={head} sub="The crew picks who to call by what they can do. First names or made-up names are fine.">Who does what?</Head>
      <ul className="people">{b.people.map((p) => (
        <li key={p.id}>
          <div className="two"><Text label="Name" value={p.name} max={40} onChange={(name) => edit(p.id, { name })} /><Text label="Job title" value={p.title} max={40} onChange={(title) => edit(p.id, { title })} /></div>
          <div className="jobs" role="group" aria-label={`What ${p.name || "this person"} does`}>{ROLES.map((r) => <button key={r} type="button" title={JOBS[r].hint} aria-pressed={p.roles.includes(r)} onClick={() => set(giveJob(b, p.id, r, !p.roles.includes(r)))}>{JOBS[r].label}</button>)}</div>
          {b.people.length > 1 && <button type="button" className="link small" onClick={() => set(dropPerson(b, p.id))}>Remove {p.name || "this person"}</button>}
        </li>))}</ul>
      {b.people.length < 6 && <button type="button" className="btn btn-quiet btn-small add" onClick={() => set({ ...b, people: [...b.people, newPerson(b)] })}>Add someone</button>}
      <p className="note">Each job belongs to one person. A job nobody has goes to the boss.</p>
    </>
  );
}

function Money({ b, set, head }: Part) {
  const edit = (id: string, p: Partial<Business["suppliers"][number]>) => set({ ...b, suppliers: b.suppliers.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  return (
    <>
      <Head r={head} sub="Rough numbers are fine. They set how much there is to steal.">How does money move?</Head>
      <ul className="people">{b.suppliers.map((s, i) => (
        <li key={s.id}>
          <Text label={i === 0 ? "Your biggest supplier" : "Another supplier"} value={s.name} max={50} onChange={(name) => edit(s.id, { name })} />
          <div className="two"><Num label="A usual bill" money value={s.bill} min={20} max={500_000} onChange={(bill) => edit(s.id, { bill })} /><Num label="Bills a month" value={s.perMonth} min={1} max={20} onChange={(perMonth) => edit(s.id, { perMonth })} /></div>
          {b.suppliers.length > 1 && <button type="button" className="link small" onClick={() => set({ ...b, suppliers: b.suppliers.filter((x) => x.id !== s.id) })}>Remove {s.name || "this supplier"}</button>}
        </li>))}</ul>
      {b.suppliers.length < 5 && <button type="button" className="btn btn-quiet btn-small add" onClick={() => set({ ...b, suppliers: [...b.suppliers, newSupplier()] })}>Add a supplier</button>}
      <div className="two"><Num label="Usually in the bank" money value={b.cash} max={50_000_000} onChange={(cash) => set({ ...b, cash })} /><Num label="A usual sale" money value={b.order} min={1} max={100_000} onChange={(order) => set({ ...b, order })} /></div>
      <Num label="Customers on file" value={b.customers} max={5_000_000} onChange={(customers) => set({ ...b, customers })} />
      <Fact b={b} set={set} k="takesChecks" ask="Do you accept checks?" />
    </>
  );
}

function Outside({ b, set, head }: Part) {
  return (
    <>
      <Head r={head} sub="The crew starts by looking. These are the things they look for.">What can strangers see?</Head>
      <Fact b={b} set={set} k="website.namesStaff" ask="Does your website or social media name your staff?" />
      <Fact b={b} set={set} k="website.namesSuppliers" ask="Can someone tell who your suppliers are?" why="A logo wall, a thank-you post or a label on the shelf counts." />
      <Fact b={b} set={set} k="website.bossOnVideo" ask="Is there a video or recording of the boss talking?" why="A short clip is enough to copy a voice." />
      <Fact b={b} set={set} k="chatbot.on" ask="Is there a chatbot on your website?" />
      {b.chatbot.on && <>
        <Fact b={b} set={set} k="chatbot.looksUpOrders" ask="Can the chatbot look up an order or booking?" />
        <Choice ask="Can the chatbot give a refund by itself?" options={[{ label: "No", value: 0 }, { label: "Small ones", value: 50 }, { label: "Up to $200", value: 200 }]} value={b.source["chatbot.refundsUpTo"] ? b.chatbot.refundsUpTo : null} onChange={(v) => set(writeFact(b, "chatbot.refundsUpTo", v))} />
      </>}
    </>
  );
}

function House({ b, set, head }: Part) {
  return (
    <>
      <Head r={head} sub="Answer for a normal busy day, not for how it is supposed to work.">What happens when someone asks?</Head>
      {QUESTIONS.filter((q) => !q.when || q.when(b)).map((q) => <Choice key={q.key} ask={q.ask} why={q.why} options={q.options} value={b.source[q.key] ? readFact(b, q.key) : null} onChange={(v) => set(writeFact(b, q.key, v))} />)}
    </>
  );
}
