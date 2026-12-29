import { LegalDataMissing, PageTitle } from "@/components/ui";
import { CHECK_CONTROLS } from "@/config/checks";
import { LEGAL_NOTICE, loadLegalData } from "@/lib/legal/data";
import { requireCtx } from "@/lib/session";

export const metadata = { title: "Laws" };

const SEVERITY: Record<string, string> = { high: "High", medium: "Medium", low: "Low" };

export default async function LawsPage() {
  await requireCtx();
  const legal = loadLegalData();
  if (!legal.ok) {
    return (
      <>
        <PageTitle title="Laws" />
        <LegalDataMissing reason={legal.reason} />
        <p className="notice">{LEGAL_NOTICE}</p>
      </>
    );
  }
  const d = legal.data;
  const name = (id: string, list: { id: string; name: string }[]) => list.find((x) => x.id === id)?.name ?? id;
  const outside = new Set(Object.values(CHECK_CONTROLS));
  const unmapped = Object.values(CHECK_CONTROLS).filter((id) => !d.controls.some((c) => c.id === id));
  return (
    <>
      <PageTitle title="Laws" lead="The laws and controls Fieldwork checks against, exactly as they appear in the data file." tone="lavender" />
      <p className="notice mb-4">
        <strong>Laws checked on {d.checkedOn}.</strong> {LEGAL_NOTICE}
      </p>
      {unmapped.length > 0 ? (
        <p className="notice notice-error mb-4" role="alert">
          Setup needed: {unmapped.length} of the outside tests are not linked to a control in the data file. Their findings are rated medium and cite no law until this is set in <code>src/config/checks.ts</code>.
        </p>
      ) : null}
      <section className="mb-12">
        <h2 className="mb-3 text-3xl">Laws ({d.laws.length})</h2>
        <ul className="rows border-t border-ink [&>li:first-child]:border-t-0">
          {d.laws.map((law) => (
            <li key={law.id} className="row">
              <h3 className="text-lg">{law.name}</h3>
              {law.summary ? <p className="mt-1 text-sm">{law.summary}</p> : null}
              <dl className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">Where</dt>
                  <dd>{law.jurisdictionIds.map((id) => name(id, d.jurisdictions)).join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-muted">Kinds of AI use</dt>
                  <dd>{law.useIds.length ? law.useIds.map((id) => name(id, d.uses)).join(", ") : "All"}</dd>
                </div>
              </dl>
              {law.url ? (
                <p className="mt-2 text-sm">
                  <a className="link" href={law.url} rel="noreferrer noopener" target="_blank">
                    Source
                  </a>
                </p>
              ) : null}
              <p className="mt-2 text-xs text-muted">Checked on {d.checkedOn}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-3xl">Controls ({d.controls.length})</h2>
        <ul className="rows border-t border-ink [&>li:first-child]:border-t-0">
          {d.controls.map((c) => (
            <li key={c.id} className="row">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-lg">{c.name}</h3>
                <span className="chip">{SEVERITY[c.severity]} severity</span>
              </div>
              <p className="mt-1 text-sm">
                <span className="text-muted">Question for the owner: </span>
                {c.ownerQuestion}
              </p>
              <p className="mt-1 text-sm">
                <span className="text-muted">Rests on: </span>
                {c.lawIds.map((id) => name(id, d.laws)).join("; ")}
              </p>
              <p className="mt-1 text-sm text-muted">{outside.has(c.id) ? "Checked by testing the assistant from outside." : "Checked by asking the business."}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-sm text-muted">
        Laws checked on {d.checkedOn}. {LEGAL_NOTICE}
      </p>
    </>
  );
}
