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
    <div className="isolate min-h-screen overflow-x-clip">
      <header className="no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-8 gap-y-1 px-4 pb-3 pt-6 sm:px-8">
          <Link href="/clients" className="serif inline-flex items-baseline text-[1.7rem] leading-none tracking-[-0.03em] text-ink no-underline">
            Fieldwork
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seals/pine.png" alt="" className="-mb-1 ml-px size-[18px]" />
          </Link>
          <MainNav />
          <div className="ml-auto flex flex-wrap items-baseline gap-x-4 text-sm">
            <span className="text-ink/75">{ctx.partner.name}</span>
            <form action={signOutAction}>
              <button className="py-1 underline hover:text-pine" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {offline ? (
        <div className="no-print py-1 text-[13px] leading-5">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <span className="chip mr-2 align-baseline text-ink">Practice mode</span>
            <span className="sr-only">: </span>
            For trying out the demo only. Answers are checked by a simple stand-in, not by AI, and letters are marked as practice runs. To check real clients, add an Anthropic API key.
          </div>
        </div>
      ) : null}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-8 sm:pt-16">{children}</main>
    </div>
  );
}
