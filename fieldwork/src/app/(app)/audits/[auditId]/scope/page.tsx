import Link from "next/link";
import { notFound } from "next/navigation";
import { saveScopeAction, systemAction } from "../../../../actions";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, LegalDataMissing, LegalNotice, PageTitle, Seal } from "@/components/ui";
import { CHECK_CONTROLS } from "@/config/checks";
import { auditScope, getAudit, StringListSchema } from "@/lib/audit";
import { parseStored } from "@/lib/json";
import { loadLegalData } from "@/lib/legal/data";
import { computeScope } from "@/lib/legal/scope";
import { requireCtx } from "@/lib/session";

export const metadata = { title: "Step 3: Find the AI and set scope" };

export default async function ScopePage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const systems = await ctx.db.aiSystem.findMany({ where: { auditId }, orderBy: { createdAt: "asc" } });
  const legal = loadLegalData();
  const locked = audit.round > 0;
  const saved = auditScope(audit);
  const client = {
    jurisdictions: parseStored(audit.client.jurisdictions, StringListSchema, []),
    uses: parseStored(audit.client.uses, StringListSchema, []),
  };
  const computed = legal.ok ? computeScope(legal.data, client) : [];
  const outside = new Set(Object.values(CHECK_CONTROLS));
  const target = systems.find((s) => s.isTestTarget);

  return (
    <>
      <PageTitle title="Step 3: Find the AI and set scope" lead="Fieldwork looked for a chatbot on the website. Confirm it is the right one, then confirm what to check it for." tone="sky" object={
        <div className="flex items-end justify-end gap-2" aria-hidden="true">
          <p className="mb-6 max-w-[15rem] rounded-[26px] rounded-br-md bg-ink px-6 py-4 text-lg leading-snug text-paper">{(target ?? systems[0])?.name ?? "No chatbot found yet"}</p>
          <Seal verdict="none" className="w-40" />
        </div>
      } />
      <ErrorNotice message={error} />

      <section className="panel mb-10">
        <h2 className="text-2xl">AI in use</h2>
        <p className="mt-1 text-sm text-muted">
          {audit.crawledAt ? "Chat widgets spotted on the pages that were read. Confirm the list and add anything that is missing." : "Read the site in step 2 to look for chat widgets, or add the AI by hand."}
        </p>
        {systems.length === 0 ? (
          <p className="mt-3 text-sm">No chat widget was found on the site.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline" data-testid="system-list">
            {systems.map((s) => (
              <li key={s.id} className="py-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-medium">{s.name}</span>
                  <span className="chip">{s.source === "detected" ? "Found on the site" : "Added by hand"}</span>
                  {s.confirmed ? <span className="chip chip-good">Confirmed</span> : null}
                  {s.isTestTarget ? <span className="chip text-ink">Will be tested</span> : null}
                </div>
                {s.foundOn ? <p className="mt-1 text-sm text-muted">Seen on {s.foundOn}</p> : null}
                {s.evidence ? (
                  <details className="text-sm">
                    <summary className="link cursor-pointer py-2">Show what was matched</summary>
                    <code className="block overflow-x-auto border-l-2 border-hairline bg-paper2 p-2 text-xs">{s.evidence}</code>
                  </details>
                ) : null}
                {!locked ? (
                  <form action={systemAction} className="mt-2 flex flex-wrap gap-2">
                    <input type="hidden" name="auditId" value={audit.id} />
                    <input type="hidden" name="systemId" value={s.id} />
                    {!s.confirmed ? (
                      <SubmitButton name="intent" value="confirm" className="btn btn-small">
                        Confirm it is in use
                      </SubmitButton>
                    ) : (
                      <SubmitButton name="intent" value="unconfirm" className="btn btn-small">
                        Not in use
                      </SubmitButton>
                    )}
                    {!s.isTestTarget ? (
                      <SubmitButton name="intent" value="target" className="btn btn-primary btn-small">
                        Test this one
                      </SubmitButton>
                    ) : null}
                    {s.source === "added" ? (
                      <SubmitButton name="intent" value="remove" className="btn btn-small">
                        Delete
                      </SubmitButton>
                    ) : null}
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {!locked ? (
          <form action={systemAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-hairline pt-3">
            <input type="hidden" name="auditId" value={audit.id} />
            <input type="hidden" name="intent" value="add" />
            <div className="min-w-0 flex-1 basis-56">
              <label className="label" htmlFor="system-name">
                Add an AI that was not found
              </label>
              <input className="input" id="system-name" name="name" maxLength={120} placeholder="For example: website chat assistant" />
            </div>
            <SubmitButton className="btn" pendingLabel="Adding">
              Add
            </SubmitButton>
          </form>
        ) : (
          <p className="hint mt-2">The tests have started, so this list is locked.</p>
        )}
        {!target ? <p className="notice mt-3">Choose one AI to test. The others are listed in the letter as not tested.</p> : null}
      </section>

      <section className="panel">
        <h2 className="text-2xl">What applies to this client</h2>
        {!legal.ok ? (
          <div className="mt-3">
            <LegalDataMissing reason={legal.reason} />
            <p className="text-sm">
              You can carry on without it. The assistant is still tested against the business&apos;s own published rules, and the letter will say that laws were not checked.
            </p>
            <form action={saveScopeAction} className="mt-3 flex flex-wrap items-center gap-3">
              <input type="hidden" name="auditId" value={audit.id} />
              <SubmitButton pendingLabel="Saving">Continue without laws</SubmitButton>
              {audit.scopeConfirmedAt ? (
                <Link className="link" href={`/audits/${audit.id}/test`}>
                  Go to step 4
                </Link>
              ) : null}
            </form>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted">
              Worked out from where {audit.client.name} operates and how it uses AI. Change a line only if you know better, and say why. Every decision is saved with its reason.
            </p>
            <div className="mt-2">
              <LegalNotice checkedOn={legal.data.checkedOn} />
            </div>
            <form action={saveScopeAction} className="mt-4">
              <input type="hidden" name="auditId" value={audit.id} />
              <ul className="divide-y divide-hairline" data-testid="scope-list">
                {computed.map((auto) => {
                  const control = legal.data.controls.find((c) => c.id === auto.controlId)!;
                  const current = saved.find((d) => d.controlId === auto.controlId);
                  const inScope = current ? current.inScope : auto.inScope;
                  const personReason = current?.decidedBy === "person" ? current.reason : "";
                  const laws = legal.data.laws.filter((l) => control.lawIds.includes(l.id));
                  return (
                    <li key={control.id} className="py-4">
                      <label className="flex items-start gap-3">
                        <input type="checkbox" name={`in_${control.id}`} defaultChecked={inScope} className="mt-1 size-5 shrink-0 accent-pine" />
                        <span>
                          <span className="font-medium">{control.name}</span>
                          <span className="ml-2 chip">{outside.has(control.id) ? "Tested from outside" : "Asked in the questionnaire"}</span>
                        </span>
                      </label>
                      <p className="mt-1 pl-8 text-sm">{auto.reason}</p>
                      <p className="mt-1 pl-8 text-sm text-muted">Rests on: {laws.map((l) => l.name).join("; ")}</p>
                      <div className="mt-2 pl-8">
                        <label className="label" htmlFor={`reason_${control.id}`}>
                          Your reason, if you change this line
                        </label>
                        <input className="input" id={`reason_${control.id}`} name={`reason_${control.id}`} defaultValue={personReason} maxLength={500} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SubmitButton pendingLabel="Saving">{audit.scopeConfirmedAt ? "Save scope" : "Confirm scope and continue"}</SubmitButton>
                {audit.scopeConfirmedAt ? (
                  <Link className="link" href={`/audits/${audit.id}/test`}>
                    Go to step 4
                  </Link>
                ) : null}
              </div>
            </form>
          </>
        )}
      </section>
    </>
  );
}
