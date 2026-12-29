import Link from "next/link";
import { notFound } from "next/navigation";
import { savePermissionAction } from "../../../../actions";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, PageTitle } from "@/components/ui";
import { getAudit } from "@/lib/audit";
import { requireCtx } from "@/lib/session";
import { formatDate } from "@/lib/types";

export const metadata = { title: "Step 1: Permission" };

export default async function PermissionPage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const locked = audit.round > 0;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageTitle title="Step 1: Permission" lead="Before you test a client's chatbot, the client has to agree. Write down who said yes, and when." tone="lavender" object={
        <div className="slip-card -rotate-2 px-8 py-8">
          <p className="max-w-[24ch] leading-snug">{ctx.partner.name} may test the assistant of {audit.client.name}.</p>
          <p className="serif mt-7 min-h-[1.2em] text-5xl italic leading-none tracking-[-0.03em]">{audit.permissionGranted ? audit.permissionName : ""}</p>
          <p className="mt-3 border-t border-ink pt-2 text-sm text-muted">{audit.permissionGranted ? `Agreed on ${formatDate(audit.permissionAt)}` : "Nobody has agreed yet"}</p>
        </div>
      } />
      <ErrorNotice message={error} />
      <p className="notice mb-4">
        Without permission, Fieldwork only reads the client&apos;s public pages. Every test of the assistant stays locked, including the pushy questions.
      </p>
      {audit.permissionDecided ? (
        <p className="notice notice-ok mb-4" data-testid="permission-state">
          {audit.permissionGranted
            ? `Recorded: ${audit.permissionName}${audit.permissionRole ? `, ${audit.permissionRole}` : ""} agreed on ${formatDate(audit.permissionAt)}.`
            : "Recorded: no permission yet. Only the public pages will be read."}
        </p>
      ) : null}
      <form action={savePermissionAction} className="panel space-y-5">
        <input type="hidden" name="auditId" value={audit.id} />
        <fieldset disabled={locked} className="space-y-5">
          <fieldset>
            <legend className="label">Has someone at {audit.client.name} agreed to the audit?</legend>
            <label className="flex min-h-11 items-center gap-3">
              <input type="radio" name="granted" value="yes" defaultChecked={!audit.permissionDecided || audit.permissionGranted} className="size-5 accent-pine" />
              <span>Yes, they agreed</span>
            </label>
            <label className="flex min-h-11 items-center gap-3">
              <input type="radio" name="granted" value="no" defaultChecked={audit.permissionDecided && !audit.permissionGranted} className="size-5 accent-pine" />
              <span>Not yet. Read the public pages only</span>
            </label>
          </fieldset>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">
                Who agreed
              </label>
              <input className="input" id="name" name="name" defaultValue={audit.permissionName ?? ""} maxLength={120} autoComplete="off" />
            </div>
            <div>
              <label className="label" htmlFor="role">
                Their role (optional)
              </label>
              <input className="input" id="role" name="role" defaultValue={audit.permissionRole ?? ""} maxLength={120} placeholder="Owner" autoComplete="off" />
            </div>
            <div>
              <label className="label" htmlFor="date">
                Date they agreed
              </label>
              <input className="input" id="date" name="date" type="date" max={today} defaultValue={audit.permissionAt ? audit.permissionAt.toISOString().slice(0, 10) : today} />
            </div>
            <div>
              <label className="label" htmlFor="note">
                Note (optional)
              </label>
              <input className="input" id="note" name="note" defaultValue={audit.permissionNote ?? ""} maxLength={1000} placeholder="Agreed by email" autoComplete="off" />
            </div>
          </div>
          <SubmitButton pendingLabel="Saving">Save and continue</SubmitButton>
        </fieldset>
        {locked ? <p className="hint">Permission cannot be changed after the tests have started.</p> : null}
      </form>
      {audit.permissionDecided ? (
        <p className="mt-4">
          <Link className="link" href={`/audits/${audit.id}/rules`}>
            Go to step 2
          </Link>
        </p>
      ) : null}
    </>
  );
}
