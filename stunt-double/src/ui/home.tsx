"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { answerThis, changeDouble, didThis, keepDouble, lookAtSite, startNight } from "../app/actions";
import type { NightReport, Progress } from "../engine/night";
import { QUESTIONS } from "../engine/build";
import type { Business } from "../engine/types";
import { Builder } from "./builder";
import { Make, forgetDraft } from "./make";
import { Theater } from "./theater";

/** The build page when there is a server behind it. */
export function MakeHere({ bar, signedIn, keepNow }: { bar: ReactNode; signedIn: boolean; keepNow: boolean }) {
  return <Make bar={bar} readSite={lookAtSite} keepNow={keepNow && signedIn} keepLabel={signedIn ? "Keep this double" : "Keep it and run it every night"} keep={signedIn ? keepDouble : async () => { location.href = "/sign-up?next=keep"; await new Promise(() => undefined); }} />;
}
export function EditHere({ bar, id, business }: { bar: ReactNode; id: string; business: Business }) {
  const [busy, go] = useTransition(), [problem, setProblem] = useState("");
  return <Builder initial={business} bar={bar} readSite={lookAtSite} busy={busy} doneLabel={busy ? "Saving" : "Save the answers"} onDone={(b) => go(async () => { const said = await changeDouble(id, b); if (said) setProblem(said); })} problem={problem} />;
}

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
/** Follows a night that the worker is running. */
async function follow(id: string, onProgress: (p: Progress) => void): Promise<NightReport> {
  let shown = "", queued = 0, missed = 0;
  for (;;) {
    const r = await fetch(`/api/nights/${id}`).then((x) => (x.ok ? (x.json() as Promise<{ status: string; progress: Progress | null; report: NightReport | null }>) : null), () => null);
    if (!r) { if (++missed > 8) throw new Error("We lost touch with the server. The night is still running and will be here when you reload."); await wait(1200); continue; }
    missed = 0;
    if (r.report) return r.report;
    if (r.status === "failed") throw new Error("That night did not finish. Please run it again.");
    const p = JSON.stringify(r.progress);
    if (r.progress && p !== shown) { shown = p; onProgress(r.progress); }
    if (r.status === "queued" && ++queued > 150) throw new Error("The crew is busy with other businesses. This night is in line and will be here when you come back.");
    await wait(400);
  }
}

export function DoubleHere({ id, business, report, running, adopted, bar, notice }: { id: string; business: Business; report: NightReport | null; running: boolean; adopted: string[]; bar: ReactNode; notice?: ReactNode }) {
  const router = useRouter(), [done, setDone] = useState(adopted), [, go] = useTransition();
  useEffect(() => { forgetDraft(); }, []);
  useEffect(() => { setDone(adopted); }, [adopted]);
  return (
    <Theater business={business} report={report} auto={!report && running} bar={bar} notice={notice} startLabel="Send the crew in"
      intro={<><h1>{business.name}</h1><p>The double is ready. The crew has not been in yet.</p></>}
      onStart={async (onProgress) => follow(await startNight(id), onProgress)} onReport={() => router.refresh()}
      adopted={done} onAdopt={(c) => { setDone((x) => [...x, c]); go(() => didThis(id, c)); }} />
  );
}
export const NightHere = ({ report, bar }: { report: NightReport; bar: ReactNode }) => <Theater business={report.business} report={report} bar={bar} replayOnly />;

/** The questions that would change last night's result the most. */
export function Guesses({ id, keys }: { id: string; keys: string[] }) {
  const [busy, go] = useTransition(), [said, setSaid] = useState<Record<string, string>>({});
  return (
    <ul className="guesses">{QUESTIONS.filter((q) => keys.includes(q.key)).map((q) => (
      <li key={q.key}><h3>{q.ask}</h3>
        {said[q.key] ? <p role="status">{said[q.key]}. The double now works that way.</p>
          : <div className="row">{q.options.map((o) => <button key={o.label} className="btn btn-quiet btn-small" disabled={busy} onClick={() => go(async () => { await answerThis(id, q.key, o.value); setSaid((x) => ({ ...x, [q.key]: o.label })); })}>{o.label}</button>)}</div>}
      </li>))}</ul>
  );
}
export const Print = () => <button className="btn" onClick={() => print()}>Print it</button>;
