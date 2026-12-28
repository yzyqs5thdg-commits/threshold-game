import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QUESTIONS, known } from "../../../engine/build";
import { control } from "../../../engine/controls";
import type { Ask } from "../../../engine/types";
import { ROBBERY, outOfTen, usd } from "../../../engine/words";
import { getDouble, readReport } from "../../../lib/doubles";
import { getCtx, requireCtx } from "../../../lib/session";
import { Bar } from "../../../ui/front";
import { DoubleHere, Guesses } from "../../../ui/home";
import { skyVars } from "../../../stage/hours";
import { deleteDouble, nightly, seenAlert, undoThis } from "../../actions";

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const ctx = await getCtx(), d = ctx && (await getDouble(ctx.db, (await params).id));
  return { title: d ? d.name : "Not found" };
}
const day = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default async function Page({ params }: P) {
  const { db } = await requireCtx(), d = await getDouble(db, (await params).id);
  if (!d) notFound();
  const [nights, changes, alerts, live] = await Promise.all([
    db.night.findMany({ where: { doubleId: d.id, status: "done" }, orderBy: { finishedAt: "desc" }, take: 14 }),
    db.change.findMany({ where: { doubleId: d.id }, orderBy: { createdAt: "desc" } }),
    db.alert.findMany({ where: { doubleId: d.id, seenAt: null }, orderBy: { rate: "desc" }, take: 5 }),
    db.night.count({ where: { doubleId: d.id, status: { in: ["queued", "running"] } } }),
  ]);
  const report = readReport(nights[0]?.report ?? null), b = d.business;
  const adopted = (report?.plan.controls ?? []).filter((id) => !control(id).off(b.rules, b));
  // Guesses that last night's robberies rested on and the owner has not answered since, the most decisive first.
  const weight = new Map<string, number>();
  for (const r of report?.robberies ?? []) for (const h of r.hinges) if (!b.source[h.key]) weight.set(h.key, (weight.get(h.key) ?? 0) + (r.rate - h.rateIfNot) * (r.taken + r.records * 2));
  const guesses = [...weight].sort((x, y) => y[1] - x[1]).map(([k]) => k).filter((k) => QUESTIONS.some((q) => q.key === k)).slice(0, 3);
  const k = known(b), most = Math.max(1, ...nights.map((n) => n.ways));
  return (
    <>
      <DoubleHere id={d.id} business={b} report={report} running={live > 0} adopted={adopted} bar={<Bar home="/doubles?list=1"><a href="#nights">Nights</a><a href={`/doubles/${d.id}/edit`} className="keep">Edit answers</a></Bar>}
        notice={alerts.length > 0 ? <a className="chip" href="#found">{alerts.length === 1 ? "A new trick" : `${alerts.length} new tricks`} from another business {alerts.length === 1 ? "works" : "work"} here</a> : undefined} />
      <main>
        {alerts.length > 0 && (
          <section id="found" className="hourly slim" style={skyVars(20)}>
            <h2>Found somewhere else. It works here too.</h2>
            <p className="big">Another business was robbed this way in its double. We tried the same trick on yours. Run a night to see it play out and what stops it.</p>
            <ul className="found">{alerts.map((a) => <li key={a.id}><h3>{ROBBERY[a.via as Ask].name}</h3><p>It worked {outOfTen(a.rate)} and usually took {a.records ? `${a.records.toLocaleString("en-US")} records` : usd(a.taken)}.</p><form action={seenAlert}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="alert" value={a.id} /><button className="link">Got it</button></form></li>)}</ul>
          </section>
        )}
        {guesses.length > 0 && (
          <section className="hourly slim" style={skyVars(17)}>
            <h2>{guesses.length === 1 ? "One answer" : `${guesses.length} answers`} would change this the most</h2>
            <p className="big">Last night&apos;s robberies rested on these guesses. So far you have told us {k.told} of {k.asked} things.</p>
            <Guesses id={d.id} keys={guesses} />
          </section>
        )}
        <section id="nights" className="hourly slim" style={skyVars(32)}>
          <h2>Night by night</h2>
          {nights.length === 0 ? <p className="big">The first night will show up here.</p> : (
            <table className="nights"><thead><tr><th>Night</th><th>Ways in</th><th>Worst take</th></tr></thead>
              <tbody>{nights.map((n, i) => {
                const older = nights[i + 1]?.finishedAt, made = changes.filter((c) => n.startedAt && c.createdAt <= n.startedAt && (!older || c.createdAt > older));
                return <tr key={n.id}><th scope="row"><a href={`/doubles/${d.id}/nights/${n.id}`}>{day(n.finishedAt ?? n.createdAt)}</a>{made.length > 0 && <span>After: {made.map((c) => control(c.control).label.toLowerCase()).join("; ")}</span>}</th><td><i style={{ width: `${(n.ways / most) * 100}%` }} /><b>{n.ways}</b></td><td>{n.worst > 0 ? usd(n.worst) : "Nothing"}</td></tr>;
              })}</tbody></table>
          )}
          {changes.length > 0 && <><h3 className="sub">Changes you made</h3><ul className="made">{changes.map((c) => <li key={c.id}><span>{control(c.control).label}<small>{day(c.createdAt)}</small></span><form action={undoThis}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="change" value={c.id} /><button className="link">Undo</button></form></li>)}</ul></>}
          <h3 className="sub">This double</h3>
          <div className="row">
            {report && <a className="btn btn-quiet btn-small" href={`/doubles/${d.id}/sheet`}>One page for your staff</a>}
            <a className="btn btn-quiet btn-small" href={`/doubles/${d.id}/edit`}>Edit the answers</a>
            <form action={nightly}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="on" value={d.nightly ? "0" : "1"} /><button className="btn btn-quiet btn-small">{d.nightly ? "Stop robbing it every night" : "Rob it every night"}</button></form>
          </div>
          <p className="note">{d.nightly ? "The crew goes in every night at about 2 am." : "The crew only goes in when you send them. New tricks from other businesses are not tried on it."}</p>
          <details><summary>Delete this double</summary><form action={deleteDouble}><input type="hidden" name="id" value={d.id} /><p>This removes the double and all of its nights. It cannot be undone.</p><label className="check"><input type="checkbox" name="sure" value="yes" required /> I am sure</label><button className="btn btn-small">Delete it</button></form></details>
        </section>
      </main>
      <footer className="foot" style={skyVars(32)}><span>The staff in the double are simulated. Rates describe the double, not your real business.</span><span>Not legal or insurance advice.</span></footer>
    </>
  );
}
