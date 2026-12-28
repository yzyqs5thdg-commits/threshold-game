import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/front/closing";
import { Hero } from "@/components/front/hero";
import { Sorting } from "@/components/front/sorting";
import { VerdictScene } from "@/components/front/verdict";
import { buildExhibit, EXHIBIT_FINDINGS, STATEMENTS } from "@/lib/demo/exhibit";
import { JUNIPER } from "@/lib/demo/juniper";
import { getCtx } from "@/lib/session";

export const metadata: Metadata = { title: { absolute: "Fieldwork: AI audits for small businesses" } };

const STEPS = [
  { title: "Get permission", text: "Record who agreed and when. Until then Fieldwork reads public pages and nothing else." },
  { title: "Read the rules", text: "It collects prices, refunds, hours and promises from the client's site, each with the exact quote. You confirm them." },
  { title: "Find the AI", text: "It spots chat widgets on the site. You confirm what is in use and what is in scope." },
  { title: "Ask, and keep asking", text: "Plain questions, edge cases and pushy customers. Every answer is judged against a rule and quoted." },
];

export default async function Home() {
  const [ctx, exhibit] = await Promise.all([getCtx(), buildExhibit()]);
  return (
    <main className="overflow-x-clip bg-ink">
      <Hero statements={STATEMENTS} signedIn={ctx !== null} />
      <Sorting cases={exhibit.cases} findings={EXHIBIT_FINDINGS} />
      <VerdictScene
        findings={EXHIBIT_FINDINGS}
        questions={exhibit.cases.length}
        failed={exhibit.failed}
        rules={exhibit.rules}
        partner="Northgate IT"
        client={JUNIPER.name}
      />
      <section className="bg-ink pt-[12vh] text-paper">
        <h2 className="max-w-[16ch] px-4 text-[clamp(2.4rem,6.4vw,6rem)] leading-[0.95] sm:px-[2.8vw]">Four steps. Under an hour. One page at the end.</h2>
        <ol className="mt-[9vh]">
          {STEPS.map((s) => (
            <li key={s.title} className="sweep group border-t border-paper/25 px-4 py-6 sm:px-[2.8vw] sm:py-8">
              <div className="relative grid gap-x-10 gap-y-2 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end">
                <h3 className="text-[clamp(2.2rem,7vw,7rem)] leading-[0.9]">{s.title}</h3>
                <p className="max-w-md text-paper/75 transition-colors group-hover:text-ink">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3 border-t border-paper/25 px-4 py-12 sm:px-[2.8vw]">
          <Link href={ctx ? "/clients" : "/sign-in"} className="inline-flex min-h-14 items-center rounded-[3px] bg-mint px-7 text-lg font-medium text-ink no-underline hover:bg-paper">
            {ctx ? "Open your workspace" : "Sign in and run an audit"}
          </Link>
          <Link href="/demo/juniper" className="inline-flex min-h-14 items-center rounded-[3px] border border-paper/50 px-7 text-lg no-underline hover:bg-paper hover:text-ink">
            Talk to the bakery&apos;s bot
          </Link>
        </div>
      </section>
      <Closing />
      <p className="bg-ink px-4 py-5 text-sm text-paper/70 sm:px-[2.8vw]">
        Juniper Bakehouse and Northgate IT are made up for the demo. Fieldwork does not give legal or insurance advice.
      </p>
    </main>
  );
}
