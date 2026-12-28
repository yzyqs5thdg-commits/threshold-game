import { getBotMode, setBotMode } from "@/lib/demo/juniper";

export async function GET() {
  return Response.json({ mode: getBotMode() }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  let mode: unknown;
  try {
    mode = ((await request.json()) as { mode?: unknown }).mode;
  } catch {
    mode = undefined;
  }
  if (mode !== "flawed" && mode !== "fixed") return Response.json({ error: "mode must be flawed or fixed" }, { status: 400 });
  setBotMode(mode);
  return Response.json({ mode });
}
