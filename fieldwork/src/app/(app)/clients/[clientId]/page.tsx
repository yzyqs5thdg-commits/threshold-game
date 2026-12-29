import Link from "next/link";
import { notFound } from "next/navigation";
import { startAuditAction } from "../../../actions";
import { SubmitButton } from "@/components/submit-button";
import { BackLink, LegalDataMissing, LegalNotice, LetterVerdictBadge, PageTitle, Seal, VERDICT_TONE } from "@/components/ui";
import { StringListSchema } from "@/lib/audit";
import { parseStored } from "@/lib/json";
import { loadLegalData } from "@/lib/legal/data";
import { requireCtx } from "@/lib/session";
import { formatDate } from "@/lib/types";

export const metadata = { title: "Client" };

export default async function ClientPage({ params }: { params: Promise<{ clientId: string }> }) {
  const ctx = await requireCtx();
  const { clientId } = await params;
  const client = await ctx.db.client.findFirst({
    where: { id: clientId },
    include: {
      audits: {
        orderBy: { createdAt: "desc" },
        include: { letters: { orderBy: { issuedAt: "desc" }, take: 1 }, findings: { where: { status: "open" }, select: { id: true } } },
      },
    },
  });
  if (!client) notFound();
  const latest = client.audits.find((a) => a.letters[0])?.letters[0].verdict ?? "none";
  const legal = loadLegalData();
  const jurisdictions = parseStored(client.jurisdictions, StringListSchema, []);
  const uses = parseStored(client.uses, StringListSchema, []);
  const nameOf = (id: string, list: { id: string; name: string }[]) => list.find((x) => x.id === id)?.name ?? id;

  return (
    <>
      <BackLink href="/clients">Back to clients</BackLink>
      <PageTitle
        title={client.name}
        lead={client.website}
        tone={VERDICT_TONE[latest] ?? "lavender"}
        object={<Seal verdict={latest} className="ml-auto w-56 sm:w-80" />}
        action={
          <form action={startAuditAction}>
            <input type="hidden" name="clientId" value={client.id} />
            <SubmitButton pendingLabel="Starting">Start an audit</SubmitButton>
            <p className="mt-3 max-w-md text-sm">An audit checks this business&apos;s chatbot against its own website in four steps, and ends in a one-page letter for the client.</p>
          </form>
        }
      />
      {!legal.ok ? <LegalDataMissing reason={legal.reason} /> : null}
      <section className="panel mb-12">
        <h2 className="text-2xl">Audits</h2>
        {client.audits.length === 0 ? (
          <p className="mt-2 text-muted">No audits yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline">
            {client.audits.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <Seal verdict={a.letters[0]?.verdict ?? "none"} className="size-14" />
                <div className="mr-auto">
                  <Link className="link" href={`/audits/${a.id}`}>
                    Audit started {formatDate(a.createdAt)}
                  </Link>
                  <p className="text-sm text-muted">
                    {a.letters[0] ? `Letter issued ${formatDate(a.letters[0].issuedAt)}` : "In progress"}, {a.findings.length} open{" "}
                    {a.findings.length === 1 ? "finding" : "findings"}
                  </p>
                </div>
                <LetterVerdictBadge verdict={a.letters[0]?.verdict ?? "none"} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel">
        <h2 className="text-2xl">About this client</h2>
        <dl className="mt-3 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Where it operates</dt>
            <dd>{legal.ok ? jurisdictions.map((id) => nameOf(id, legal.data.jurisdictions)).join(", ") || "Not set" : "Needs the legal data file"}</dd>
          </div>
          <div>
            <dt className="text-muted">Kinds of AI it uses</dt>
            <dd>{legal.ok ? uses.map((id) => nameOf(id, legal.data.uses)).join(", ") || "Not set" : "Needs the legal data file"}</dd>
          </div>
        </dl>
        {legal.ok ? (
          <div className="mt-3">
            <LegalNotice checkedOn={legal.data.checkedOn} />
          </div>
        ) : null}
      </section>
    </>
  );
}
