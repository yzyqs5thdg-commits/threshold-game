import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { parseBusiness } from "../../engine/build";
import { sample } from "../../engine/samples";
import { usd } from "../../engine/words";
import { requireCtx } from "../../lib/session";
import { Bar } from "../../ui/front";
import { Model } from "../../ui/model";
import { skyVars } from "../../stage/hours";
import { deleteAccount, setSharing, signOut } from "../actions";

export const metadata: Metadata = { title: "Your doubles" };

export default async function Page({ searchParams }: { searchParams: Promise<{ list?: string }> }) {
  const { db, org, user } = await requireCtx();
  const doubles = await db.double.findMany({ orderBy: { createdAt: "asc" }, include: { nights: { orderBy: { createdAt: "desc" }, take: 5, select: { id: true, status: true, ways: true, worst: true } }, _count: { select: { alerts: { where: { seenAt: null } } } } } });
  if (doubles.length === 1 && !(await searchParams).list) redirect(`/doubles/${doubles[0]!.id}`);
  const show = doubles.length <= 2 ? parseBusiness(doubles[0] ? JSON.parse(doubles[0].business) : sample("halloran")) : null;
  return (
    <main style={skyVars(32)}>
      <section className={`hourly list${show ? " beside" : ""}`} style={skyVars(32)}>
        <Bar home="/doubles?list=1"><form action={signOut}><button className="link">Sign out</button></form></Bar>
        {show && <Model business={show} hour={32} />}
        <h1>{doubles.length ? "Your doubles" : "You have no double yet"}</h1>
        {!doubles.length && <p className="big">Answer a few questions and we will build a working copy of your business for the crew to rob.</p>}
        <ul className="towns">{doubles.map((d) => {
          const last = d.nights.find((n) => n.status === "done"), busy = d.nights.some((n) => n.status === "queued" || n.status === "running");
          return (
            <li key={d.id}><h3><a href={`/doubles/${d.id}`}>{d.name}</a></h3>
              {last ? <><p className="rate">{last.ways}</p><p>{last.ways === 1 ? "way in last time" : "ways in last time"}{last.worst > 0 ? `. The worst took ${usd(last.worst)}.` : "."}</p></> : <p>{busy ? "The crew is inside right now." : "The crew has not been in yet."}</p>}
              {d._count.alerts > 0 && <p className="hot">{d._count.alerts === 1 ? "A trick" : `${d._count.alerts} tricks`} from another business also {d._count.alerts === 1 ? "works" : "work"} here</p>}
            </li>
          );
        })}</ul>
        <p><a className="btn btn-crew" href="/make">{doubles.length ? "Make another double" : "Make your double"}</a></p>
      </section>
      <section className="hourly slim" style={skyVars(20)}>
        <h2>Shared tricks</h2>
        <p className="big">When something works on your double, other doubles are tested against it that night, and yours is tested against theirs. A shared trick is a few words from a fixed list, such as &quot;call, bookkeeper, as a supplier&quot;. It never holds a name, an amount or anything you typed.</p>
        <form action={setSharing}><input type="hidden" name="on" value={org.shares ? "0" : "1"} /><p>You are {org.shares ? "passing tricks on" : "not passing tricks on. You still get warned about tricks from others"}.</p><button className="btn btn-quiet btn-small">{org.shares ? "Stop passing mine on" : "Pass mine on"}</button></form>
        <h2>Your account</h2>
        <p>Signed in as {user.email}</p>
        <details><summary>Delete my account</summary><form action={deleteAccount}><p>This removes your doubles, every night and your sign-in, right away. It cannot be undone.</p><label className="check"><input type="checkbox" name="sure" value="yes" required /> I am sure</label><button className="btn btn-small">Delete everything</button></form></details>
      </section>
    </main>
  );
}
