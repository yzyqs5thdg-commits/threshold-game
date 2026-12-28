import { clientsCsv, filterClientRows, listClientRows } from "@/lib/clients";
import { getCtx } from "@/lib/session";

export async function GET(request: Request) {
  const ctx = await getCtx();
  if (!ctx) return new Response("Sign in first.", { status: 401 });
  const url = new URL(request.url);
  const rows = filterClientRows(await listClientRows(ctx.db), {
    q: url.searchParams.get("q") ?? undefined,
    verdict: url.searchParams.get("verdict") ?? undefined,
  });
  return new Response(clientsCsv(rows), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="fieldwork-clients.csv"',
      "cache-control": "no-store",
    },
  });
}
