import { getAudit, maybeIssueRetestUpdate, runBatch } from "@/lib/audit";
import { appOrigin } from "@/lib/env";
import { ModelSetupError } from "@/lib/model";
import { getCtx } from "@/lib/session";

/** Asks and judges the next few questions. The test page calls this until nothing is pending. */
export async function POST(request: Request, { params }: { params: Promise<{ auditId: string }> }) {
  const ctx = await getCtx();
  if (!ctx) return Response.json({ error: "Sign in first." }, { status: 401 });
  const origin = request.headers.get("origin");
  if (origin && origin !== appOrigin() && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Wrong origin." }, { status: 403 });
  }
  const { auditId } = await params;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) return Response.json({ error: "Not found." }, { status: 404 });
  const who = { partnerId: ctx.partnerId, userId: ctx.user.id };
  try {
    const progress = await runBatch(ctx.db, who, auditId, 5);
    let letterIssued = false;
    if (progress.pending === 0) letterIssued = await maybeIssueRetestUpdate(ctx.db, who, auditId, ctx.partner);
    return Response.json({ ...progress, letterIssued }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const message = e instanceof ModelSetupError ? e.message : "The run stopped because of an error. Try again.";
    return Response.json({ error: message }, { status: 500 });
  }
}
