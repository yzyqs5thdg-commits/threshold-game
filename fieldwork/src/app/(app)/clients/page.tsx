import Link from "next/link";
import { LetterVerdictBadge, PageTitle } from "@/components/ui";
import { filterClientRows, listClientRows } from "@/lib/clients";
import { requireCtx } from "@/lib/session";
import { formatDate, LETTER_VERDICTS, LETTER_VERDICT_LABEL } from "@/lib/types";

export const metadata = { title: "Clients" };

const COLS = "md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.2fr)] md:gap-x-6";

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
      <form method="get" className="mb-8 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <label className="label" htmlFor="q">
            Search
          </label>
          <input className="input" id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Client name or website" />
        </div>
        <div className="min-w-0 flex-1 basis-40 sm:max-w-56">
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
        <p className="panel text-muted">{all.length === 0 ? "No clients yet. Add your first client to start an audit." : "No clients match this filter."}</p>
      ) : (
        <>
          {/* Column heads for wide screens. On a phone each line carries its own labels. */}
          <div aria-hidden="true" className={`eyebrow hidden border-t border-ink py-2 md:grid ${COLS}`}>
            <span>Client</span>
            <span>Verdict</span>
            <span>Last audit</span>
            <span>Open findings</span>
            <span>Retest due</span>
          </div>
          <ul className="rows border-t border-ink md:border-t-0" data-testid="client-list">
            {rows.map((r) => {
              const overdue = r.retestDue !== null && r.retestDue.getTime() < now;
              return (
                <li key={r.id} className={`row first:border-t-0 md:grid md:items-baseline md:first:border-t ${COLS}`}>
                  <div className="min-w-0">
                    <h2 className="text-[22px] leading-7">
                      <Link href={`/clients/${r.id}`} className="no-underline hover:underline">
                        {r.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted">{r.website.replace(/^https?:\/\//, "")}</p>
                  </div>
                  <p className="mt-2 md:mt-0">
                    <LetterVerdictBadge verdict={r.verdict} />
                  </p>
                  <dl className="mt-3 grid grid-cols-3 gap-x-4 text-sm md:contents">
                    <div>
                      <dt className="eyebrow md:sr-only">Last audit</dt>
                      <dd className={r.lastAuditAt ? "" : "text-muted"}>{r.lastAuditAt ? formatDate(r.lastAuditAt) : "None yet"}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow md:sr-only">Open findings</dt>
                      <dd className={r.openFindings > 0 ? "font-medium" : "text-muted"}>{r.openFindings}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow md:sr-only">Retest due</dt>
                      <dd className={overdue ? "font-medium text-red" : r.retestDue ? "" : "text-muted"}>
                        {r.retestDue ? `${formatDate(r.retestDue)}${overdue ? " (overdue)" : ""}` : "Not needed"}
                      </dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
