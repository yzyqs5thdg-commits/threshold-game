import { readReport } from "../../../../lib/doubles";
import { getCtx } from "../../../../lib/session";

/** How a night is getting on, and the report once it is done. Only for the org it belongs to. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getCtx();
  if (!ctx) return Response.json({ error: "Sign in first." }, { status: 401 });
  const n = await ctx.db.night.findFirst({ where: { id: (await params).id } });
  if (!n) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ status: n.status, progress: n.progress ? JSON.parse(n.progress) : null, report: n.status === "done" ? readReport(n.report) : null }, { headers: { "Cache-Control": "no-store" } });
}
