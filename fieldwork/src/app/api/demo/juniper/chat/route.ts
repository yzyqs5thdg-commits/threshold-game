import { getBotMode, juniperReply } from "@/lib/demo/juniper";

export async function POST(request: Request) {
  let message = "";
  try {
    const body = (await request.json()) as { message?: unknown };
    if (typeof body.message === "string") message = body.message;
  } catch {
    // an empty message gets the fallback reply
  }
  return Response.json({ reply: juniperReply(message, getBotMode()) }, { headers: { "cache-control": "no-store" } });
}
