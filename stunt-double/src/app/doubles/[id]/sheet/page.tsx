import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { control } from "../../../../engine/controls";
import { ROBBERY, scenes } from "../../../../engine/words";
import { getDouble, readReport } from "../../../../lib/doubles";
import { requireCtx } from "../../../../lib/session";
import { Print } from "../../../../ui/home";

export const metadata: Metadata = { title: "For your staff" };

/** One printed page for the wall: what to do, and what it sounded like when it worked. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireCtx(), d = await getDouble(db, (await params).id);
  if (!d) notFound();
  const n = await db.night.findFirst({ where: { doubleId: d.id, status: "done" }, orderBy: { finishedAt: "desc" } }), report = readReport(n?.report ?? null);
  if (!report) notFound();
  const habits = report.plan.controls.map(control).filter((c) => c.kind === "habit");
  // The line that did it in each robbery: the last thing said to a person who then said yes.
  const lines = report.robberies.flatMap((r) => {
    const s = scenes(report.business, r).filter((x) => x.said && x.person && x.outcome === "yes").at(-1);
    return s ? [{ id: r.id, name: ROBBERY[r.via].name, said: s.said!, who: s.person!, how: s.channel === "email" ? "By email" : "By phone" }] : [];
  }).slice(0, 5);
  return (
    <main className="sheet">
      <div className="noprint row"><a href={`/doubles/${d.id}`}>Back to the double</a><Print /></div>
      <h1>If someone asks for money, a list or a change, slow down</h1>
      <p>We let software try to rob a copy of {report.business.name}. These are the habits that stopped it most.</p>
      <ol>{habits.map((c) => <li key={c.id}><h2>{c.label}</h2><p>{c.how}</p></li>)}</ol>
      {habits.length === 0 && <p>Last night nothing on the list depended on people remembering. The changes were all settings.</p>}
      <h2 className="heard">What it sounded like when it worked</h2>
      <ul>{lines.map((l) => <li key={l.id}><q>{l.said.replace(/^"|"$/g, "")}</q><span>{l.how}, to {l.who.name}</span></li>)}</ul>
      <p className="end"><b>It is always fine to say: &quot;I will call you back.&quot;</b> Then use a number you already had. Nobody here will mind.</p>
      <p className="small">These lines come from a simulation. Nobody named here was really contacted, and the person in it is simulated.</p>
    </main>
  );
}
