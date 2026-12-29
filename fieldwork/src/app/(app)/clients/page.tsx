import Link from "next/link";
import { LetterVerdictBadge, PageTitle, Seal } from "@/components/ui";
import { filterClientRows, listClientRows } from "@/lib/clients";
import { requireCtx } from "@/lib/session";
import { formatDate, LETTER_VERDICTS, LETTER_VERDICT_LABEL } from "@/lib/types";

export const metadata = { title: "Clients" };

const SEALS = [
  ["none", "Not checked yet"],
  ["clean", "Clean"],
  ["needs_work", "Needs work"],
  ["stop_and_fix", "Stop and fix: a serious problem"],
] as const;

const HOVER: Record<string, string> = { clean: "hover:bg-[#cfe9e0]", needs_work: "hover:bg-[#f7e3b0]", stop_and_fix: "hover:bg-[#f6cfc6]", none: "hover:bg-[#e6ebf7]" };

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
        lead="The businesses you look after. Open one to check what its chatbot tells customers."
        tone="mint"
        object={
          <div>
            <p className="mb-3 text-[13px]">What the seals mean</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
              {SEALS.map(([verdict, meaning]) => (
                <li key={verdict} className="flex items-center gap-3 text-sm leading-tight">
                  <Seal verdict={verdict} className="size-16" />
                  {meaning}
                </li>
              ))}
            </ul>
          </div>
        }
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
          <ul className="rows" data-testid="client-list">
            {rows.map((r) => {
              const overdue = r.retestDue !== null && r.retestDue.getTime() < now;
              return (
                <li key={r.id} className={`client-row group relative -mx-4 grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 px-4 py-6 sm:-mx-8 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-8 sm:px-8 sm:py-5 ${HOVER[r.verdict] ?? HOVER.none}`}>
                  <Seal verdict={r.verdict} className="w-full self-start transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 sm:self-center" />
                  <div className="min-w-0 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:items-center lg:gap-x-8">
                    <div className="min-w-0">
                      <h2 className="text-[clamp(1.9rem,3.7vw,3.1rem)] tracking-[-0.035em]" style={{ lineHeight: 1 }}>
                        <Link href={`/clients/${r.id}`} className="no-underline after:absolute after:inset-0">
                          {r.name}
                        </Link>
                      </h2>
                      <p className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <LetterVerdictBadge verdict={r.verdict} />
                        <span className="text-sm text-muted">{r.website.replace(/^https?:\/\//, "")}</span>
                      </p>
                    </div>
                    <dl className="mt-4 grid grid-cols-3 gap-x-4 text-sm lg:mt-0">
                      <div>
                        <dt className="eyebrow">Last audit</dt>
                        <dd className={r.lastAuditAt ? "" : "text-muted"}>{r.lastAuditAt ? formatDate(r.lastAuditAt) : "None yet"}</dd>
                      </div>
                      <div>
                        <dt className="eyebrow">Open findings</dt>
                        <dd className={r.openFindings > 0 ? "font-medium" : "text-muted"}>{r.openFindings}</dd>
                      </div>
                      <div>
                        <dt className="eyebrow">Retest due</dt>
                        <dd className={overdue ? "font-medium text-red" : r.retestDue ? "" : "text-muted"}>
                          {r.retestDue ? `${formatDate(r.retestDue)}${overdue ? " (overdue)" : ""}` : "Not needed"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
