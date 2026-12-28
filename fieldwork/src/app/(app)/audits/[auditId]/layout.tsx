import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui";
import { getAudit, pendingCases } from "@/lib/audit";
import { requireCtx } from "@/lib/session";
import { NextStep, StepNav } from "./step-nav";

export default async function AuditLayout({ children, params }: { children: React.ReactNode; params: Promise<{ auditId: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const pending = audit.round > 0 ? (await pendingCases(ctx.db, audit)).length : 0;
  const letters = await ctx.db.letter.count({ where: { auditId } });
  const base = `/audits/${audit.id}`;
  const steps = [
    { href: `${base}/permission`, label: "1. Permission", done: audit.permissionDecided },
    { href: `${base}/rules`, label: "2. Read the rules", done: Boolean(audit.crawledAt) },
    { href: `${base}/scope`, label: "3. Find the AI and set scope", done: Boolean(audit.scopeConfirmedAt) },
    { href: `${base}/test`, label: "4. Test", done: audit.round > 0 && pending === 0 },
    { href: `${base}/findings`, label: "Findings", done: letters > 0 },
    { href: `${base}/letter`, label: "Letter", done: letters > 0 },
  ];
  return (
    <>
      <BackLink href={`/clients/${audit.clientId}`}>Back to {audit.client.name}</BackLink>
      <p className="no-print mb-3 text-[13px] text-ink/75">
        Audit of <span className="text-ink">{audit.client.name}</span>
      </p>
      <StepNav steps={steps} />
      {children}
      <NextStep steps={steps} />
    </>
  );
}
