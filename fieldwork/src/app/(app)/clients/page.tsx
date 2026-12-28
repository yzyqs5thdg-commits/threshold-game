import Link from "next/link";
import { LetterVerdictBadge, PageTitle } from "@/components/ui";
import { filterClientRows, listClientRows } from "@/lib/clients";
import { requireCtx } from "@/lib/session";
import { formatDate, LETTER_VERDICTS, LETTER_VERDICT_LABEL } from "@/lib/types";

export const metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; verdict?: string }> }) {
  const ctx = await requireCtx();
  const sp = await searchParams;
  const all = await listClientRows(ctx.db);
  const rows = filterClientRows(all, sp);
  const query = new URLSearchParams();
  if (sp.q) query.set("q", sp.q);
  if (sp.verdict) query.set("verdict", sp.verdict);
  const exportHref = `/clients/export.csv${query.size ? `?${query}` : ""}`;
  const now = Date.now();

  return (
    <>
      <PageTitle
        title="Clients"
        lead="Every client, its latest verdict and what is still open."
        action={
          <Link href="/clients/new" className="btn btn-primary">
            Add client
          </Link>
        }
      />
      <form method="get" className="card mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <label className="label" htmlFor="q">
            Search
          </label>
          <input className="input" id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Client name or website" />
        </div>
        <div className="min-w-0 flex-1 basis-40">
          <label className="label" htmlFor="verdict">
            Verdict
          </label>
          <select className="input" id="verdict" name="verdict" defaultValue={sp.verdict ?? "all"}>
            <option value="all">All verdicts</option>
            {LETTER_VERDICTS.map((v) => (
              <option key={v} value={v}>
                {LETTER_VERDICT_LABEL[v]}
              </option>
            ))}
            <option value="none">Not audited yet</option>
          </select>
        </div>
        <button className="btn" type="submit">
          Filter
        </button>
        <a className="btn" href={exportHref}>
          Export CSV
        </a>
      </form>

      {rows.length === 0 ? (
        <p className="card text-muted">{all.length === 0 ? "No clients yet. Add your first client to start an audit." : "No clients match this filter."}</p>
      ) : (
        <ul className="space-y-3" data-testid="client-list">
          {rows.map((r) => {
            const overdue = r.retestDue !== null && r.retestDue.getTime() < now;
            return (
              <li key={r.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-xl">
                      <Link href={`/clients/${r.id}`} className="hover:underline">
                        {r.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted">{r.website}</p>
                  </div>
                  <LetterVerdictBadge verdict={r.verdict} />
                </div>
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-muted">Last audit</dt>
                    <dd>{r.lastAuditAt ? formatDate(r.lastAuditAt) : "None yet"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Open findings</dt>
                    <dd>{r.openFindings}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Retest due</dt>
                    <dd className={overdue ? "font-medium text-red" : ""}>
                      {r.retestDue ? `${formatDate(r.retestDue)}${overdue ? " (overdue)" : ""}` : "Not needed"}
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
