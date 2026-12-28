import fs from "node:fs/promises";
import path from "node:path";
import { dataDir } from "@/lib/env";
import { getCtx } from "@/lib/session";

/** Download of a file attached as evidence. Only the partner that owns the answer can fetch it. */
export async function GET(_request: Request, { params }: { params: Promise<{ answerId: string }> }) {
  const ctx = await getCtx();
  if (!ctx) return new Response("Sign in first.", { status: 401 });
  const { answerId } = await params;
  const answer = await ctx.db.answer.findFirst({ where: { id: answerId } });
  if (!answer?.filePath || !answer.fileName) return new Response("Not found.", { status: 404 });
  const root = path.join(dataDir(), "uploads", ctx.partnerId);
  const full = path.resolve(dataDir(), answer.filePath);
  if (!full.startsWith(path.resolve(root) + path.sep)) return new Response("Not found.", { status: 404 });
  let bytes: Buffer;
  try {
    bytes = await fs.readFile(full);
  } catch {
    return new Response("Not found.", { status: 404 });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": `attachment; filename="${answer.fileName.replace(/[^A-Za-z0-9._-]/g, "_")}"`,
      "cache-control": "no-store",
    },
  });
}
