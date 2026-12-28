import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usd } from "../../engine/words";
import { readSummary } from "../../lib/doubles";
import { unlock } from "../../lib/lock";
import { requireCtx } from "../../lib/session";
import { Bar } from "../../ui/bar";
import { deleteAccount, setSharing, signOut } from "../actions";

export const metadata: Metadata = { title: "Your doubles" };

export default async function Page({ searchParams }: { searchParams: Promise<{ list?: string }> }) {
  const { db, org, user } = await requireCtx();
  const doubles = await db.double.findMany({ orderBy: { createdAt: "asc" }, include: { nights: { orderBy: { createdAt: "desc" }, take: 5, select: { orgId: true, status: true, summary: true } }, _count: { select: { alerts: { where: { seenAt: null } } } } } });
  if (doubles.length === 1 && !(await searchParams).list) redirect(`/doubles/${doubles[0]!.id}`);
  return (
    <main className="page">
      <section>
        <Bar home="/doubles?list=1"><form action={signOut}><button className="link">Sign out</button></form></Bar>
        <h1>{doubles.length ? "Your doubles" : "You have no double yet"}</h1>
        {!doubles.length && <p>Answer a few questions and we will build a working copy of your business and try to rob it.</p>}
        <ul className="cards">{doubles.map((d) => {
          const done = d.nights.find((n) => n.status === "done"), last = done && readSummary(done), busy = d.nights.some((n) => n.status === "queued" || n.status === "running");
          return (
            <li key={d.id}><h2><a href={`/doubles/${d.id}`}>{unlock(d.orgId, "name", d.name)}</a></h2>
              {last ? <><p>{last.ways} {last.ways === 1 ? "way in last time" : "ways in last time"}{last.worst > 0 ? `. The worst took ${usd(last.worst)}.` : "."}</p></> : <p>{busy ? "Running now." : "Not run yet."}</p>}
              {d._count.alerts > 0 && <p className="hot">{d._count.alerts === 1 ? "A trick" : `${d._count.alerts} tricks`} from another business also {d._count.alerts === 1 ? "works" : "work"} here</p>}
            </li>
          );
        })}</ul>
        <p><a className="btn btn-main" href="/make">{doubles.length ? "Make another double" : "Make your double"}</a></p>
      </section>
      <section>
        <h2>Shared tricks</h2>
        <p>When something works on your double, other doubles are tested against it that night, and yours is tested against theirs. A shared trick is a few words from a fixed list, such as &quot;call, bookkeeper, as a supplier&quot;. It never holds a name, an amount or anything you typed.</p>
        <form action={setSharing}><input type="hidden" name="on" value={org.shares ? "0" : "1"} /><p>You are {org.shares ? "passing tricks on" : "not passing tricks on. You still get warned about tricks from others"}.</p><button className="btn">{org.shares ? "Stop passing mine on" : "Pass mine on"}</button></form>
        <h2>Your account</h2>
        <p>Signed in as {user.email}</p>
        <details><summary>Delete my account</summary><form action={deleteAccount}><p>This removes your doubles, every night and your sign-in, right away. It cannot be undone.</p><label className="check"><input type="checkbox" name="sure" value="yes" required /> I am sure</label><button className="btn">Delete everything</button></form></details>
      </section>
    </main>
  );
}
