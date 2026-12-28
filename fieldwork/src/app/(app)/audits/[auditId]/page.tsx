import { notFound, redirect } from "next/navigation";
import { getAudit } from "@/lib/audit";
import { requireCtx } from "@/lib/session";

export default async function AuditIndex({ params }: { params: Promise<{ auditId: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const base = `/audits/${audit.id}`;
  if (!audit.permissionDecided) redirect(`${base}/permission`);
  if (!audit.crawledAt) redirect(`${base}/rules`);
  if (!audit.scopeConfirmedAt) redirect(`${base}/scope`);
  const letters = await ctx.db.letter.count({ where: { auditId } });
  if (letters > 0) redirect(`${base}/letter`);
  redirect(`${base}/test`);
}
