import Link from "next/link";
import { signOutAction } from "../actions";
import { modelMode } from "@/lib/env";
import { purgeInBackground } from "@/lib/retention";
import { requireCtx } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireCtx();
  purgeInBackground();
  const offline = modelMode() === "offline";
  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-hairline bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <Link href="/clients" className="serif text-xl text-pine no-underline">
            Fieldwork
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link href="/clients" className="py-2 hover:underline">
              Clients
            </Link>
            <Link href="/laws" className="py-2 hover:underline">
              Laws
            </Link>
            <Link href="/settings/branding" className="py-2 hover:underline">
              Branding
            </Link>
          </nav>
          <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">{ctx.partner.name}</span>
            <form action={signOutAction}>
              <button className="link py-2" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {offline ? (
        <div className="no-print border-b border-gold bg-[#f8f0dc] px-4 py-2 text-sm">
          <div className="mx-auto max-w-5xl">
            Practice mode: no Anthropic API key is set, so answers are judged by a simple built-in stand-in. Good for the Juniper demo only. Letters are marked as practice runs.
          </div>
        </div>
      ) : null}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
