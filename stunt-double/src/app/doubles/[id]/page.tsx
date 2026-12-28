import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QUESTIONS, known } from "../../../engine/build";
import { control } from "../../../engine/controls";
import type { Ask } from "../../../engine/types";
import { ROBBERY, outOfTen, usd } from "../../../engine/words";
import { getDouble, readAlert, readReport, readSummary } from "../../../lib/doubles";
import { unlock } from "../../../lib/lock";
import { getCtx, requireCtx } from "../../../lib/session";
import { Bar } from "../../../ui/bar";
import { DoubleHere, Guesses } from "../../../ui/home";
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
  const [nights, made, found, live] = await Promise.all([
    db.night.findMany({ where: { doubleId: d.id, status: "done" }, orderBy: { finishedAt: "desc" }, take: 14 }),
    db.change.findMany({ where: { doubleId: d.id }, orderBy: { createdAt: "desc" } }),
    db.alert.findMany({ where: { doubleId: d.id, seenAt: null } }),
    db.night.count({ where: { doubleId: d.id, status: { in: ["queued", "running"] } } }),
  ]);
  const changes = made.map((c) => ({ ...c, control: unlock(c.orgId, "change", c.control) })), alerts = found.map((a) => ({ id: a.id, ...readAlert(a) })).sort((x, y) => y.rate - x.rate).slice(0, 5);
  const report = readReport(nights[0]), b = d.business;
  const adopted = (report?.plan.controls ?? []).filter((id) => !control(id).off(b.rules, b));
  // Guesses that last night's robberies rested on and the owner has not answered since, the most decisive first.
  const weight = new Map<string, number>();
  for (const r of report?.robberies ?? []) for (const h of r.hinges) if (!b.source[h.key]) weight.set(h.key, (weight.get(h.key) ?? 0) + (r.rate - h.rateIfNot) * (r.taken + r.records * 2));
  const guesses = [...weight].sort((x, y) => y[1] - x[1]).map(([k]) => k).filter((k) => QUESTIONS.some((q) => q.key === k)).slice(0, 3);
  const k = known(b);
  return (
    <>
      <DoubleHere id={d.id} business={b} report={report} running={live > 0} adopted={adopted} bar={<Bar home="/doubles?list=1"><a href="#nights">Nights</a><a href={`/doubles/${d.id}/edit`}>Edit answers</a></Bar>}
        notice={alerts.length > 0 ? <a className="hot" href="#found">{alerts.length === 1 ? "A new trick" : `${alerts.length} new tricks`} from another business {alerts.length === 1 ? "works" : "work"} here</a> : undefined} />
      <main className="page">
        {alerts.length > 0 && (
          <section id="found">
            <h2>Found somewhere else. It works here too.</h2>
            <p>Another business was robbed this way in its copy. We tried the same trick on yours. Run it again to see how it plays out and what stops it.</p>
            <ul className="found">{alerts.map((a) => <li key={a.id}><h3>{ROBBERY[a.via as Ask].name}</h3><p>It worked {outOfTen(a.rate)} and usually took {a.records ? `${a.records.toLocaleString("en-US")} records` : usd(a.taken)}.</p><form action={seenAlert}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="alert" value={a.id} /><button className="link">Got it</button></form></li>)}</ul>
          </section>
        )}
        {guesses.length > 0 && (
          <section>
            <h2>{guesses.length === 1 ? "One answer" : `${guesses.length} answers`} would change this the most</h2>
            <p>Last night&apos;s robberies rested on these guesses. So far you have told us {k.told} of {k.asked} things.</p>
            <Guesses id={d.id} keys={guesses} />
          </section>
        )}
        <section id="nights">
          <h2>Night by night</h2>
          {nights.length === 0 ? <p>The first night will show up here.</p> : (
            <table className="nights"><thead><tr><th>Night</th><th>Ways in</th><th>Worst take</th></tr></thead>
              <tbody>{nights.map((n, i) => {
                const older = nights[i + 1]?.finishedAt, { ways, worst } = readSummary(n), made = changes.filter((c) => n.startedAt && c.createdAt <= n.startedAt && (!older || c.createdAt > older));
                return <tr key={n.id}><th scope="row"><a href={`/doubles/${d.id}/nights/${n.id}`}>{day(n.finishedAt ?? n.createdAt)}</a>{made.length > 0 && <span>After: {made.map((c) => control(c.control).label.toLowerCase()).join("; ")}</span>}</th><td>{ways}</td><td>{worst > 0 ? usd(worst) : "Nothing"}</td></tr>;
              })}</tbody></table>
          )}
          {changes.length > 0 && <><h3>Changes you made</h3><ul className="made">{changes.map((c) => <li key={c.id}><span>{control(c.control).label}<small>{day(c.createdAt)}</small></span><form action={undoThis}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="change" value={c.id} /><button className="link">Undo</button></form></li>)}</ul></>}
          <h3>This double</h3>
          <div className="row">
            {report && <a className="btn" href={`/doubles/${d.id}/sheet`}>One page for your staff</a>}
            <a className="btn" href={`/doubles/${d.id}/edit`}>Edit the answers</a>
            <form action={nightly}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="on" value={d.nightly ? "0" : "1"} /><button className="btn">{d.nightly ? "Stop robbing it every night" : "Rob it every night"}</button></form>
          </div>
          <p className="note">{d.nightly ? "This runs every night at about 2 am." : "This only runs when you start it. New tricks from other businesses are not tried on it."}</p>
          <details><summary>Delete this double</summary><form action={deleteDouble}><input type="hidden" name="id" value={d.id} /><p>This removes the double and all of its nights. It cannot be undone.</p><label className="check"><input type="checkbox" name="sure" value="yes" required /> I am sure</label><button className="btn">Delete it</button></form></details>
        </section>
      </main>
    </>
  );
}
