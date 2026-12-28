import Link from "next/link";
import { signOutAction } from "../actions";
import { modelMode } from "@/lib/env";
import { purgeInBackground } from "@/lib/retention";
import { requireCtx } from "@/lib/session";
import { MainNav } from "./main-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireCtx();
  purgeInBackground();
  const offline = modelMode() === "offline";
  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-ink">
        <div className="mx-auto flex max-w-5xl flex-wrap items-baseline gap-x-8 gap-y-1 px-4 pb-3 pt-4">
          <Link href="/clients" className="serif text-2xl leading-none text-ink no-underline">
            Fieldwork
          </Link>
          <MainNav />
          <div className="ml-auto flex flex-wrap items-baseline gap-x-4 text-sm">
            <span className="text-muted">{ctx.partner.name}</span>
            <form action={signOutAction}>
              <button className="py-1 underline hover:text-pine" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {offline ? (
        <div className="no-print border-b border-hairline py-2 text-[13px] leading-5 text-muted">
          <div className="mx-auto max-w-5xl px-4">
            <span className="chip chip-warn mr-2 align-baseline">Practice mode</span>
            <span className="sr-only">: </span>
            No Anthropic API key is set, so answers are judged by a simple built-in stand-in. Good for the Juniper demo only. Letters are marked as practice runs.
          </div>
        </div>
      ) : null}
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:pt-12">{children}</main>
    </div>
  );
}
