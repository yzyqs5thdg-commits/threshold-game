import { readReport } from "../../../../lib/doubles";
import { unlockJson } from "../../../../lib/lock";
import { getCtx } from "../../../../lib/session";

/** How a night is getting on, and the report once it is done. Only for the org it belongs to. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getCtx();
  if (!ctx) return Response.json({ error: "Sign in first." }, { status: 401 });
  const n = await ctx.db.night.findFirst({ where: { id: (await params).id } });
  if (!n) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ status: n.status, progress: n.progress ? unlockJson(n.orgId, "progress", n.progress) : null, report: n.status === "done" ? readReport(n) : null }, { headers: { "Cache-Control": "no-store" } });
}
