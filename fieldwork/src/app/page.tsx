import type { Metadata } from "next";
import Link from "next/link";
import { Glass } from "@/components/front/glass";
import { Opening } from "@/components/front/opening";
import { Reading } from "@/components/front/reading";
import { SealedLetter } from "@/components/front/sealed-letter";
import { buildExhibit, EXHIBIT_FINDINGS, STATEMENTS } from "@/lib/demo/exhibit";
import { JUNIPER } from "@/lib/demo/juniper";
import { getCtx } from "@/lib/session";

export const metadata: Metadata = { title: { absolute: "Fieldwork: AI audits for small businesses" } };

const STEPS = [
  { title: "Get permission.", text: "Record who agreed and when. Until then Fieldwork reads public pages and nothing else." },
  { title: "Read the rules.", text: "It collects prices, refunds, hours and promises from the client's site, each with the exact quote. You confirm them." },
  { title: "Find the AI.", text: "It spots chat widgets on the site. You confirm what is in use and what is in scope." },
  { title: "Ask, and keep asking.", text: "Every answer is judged against a published rule and quoted word for word. Then the letter writes itself up on one page." },
];

export default async function Home() {
  const [ctx, exhibit] = await Promise.all([getCtx(), buildExhibit()]);
  return (
    <main className="overflow-x-clip bg-paper">
      <Glass />
      <Opening statements={STATEMENTS} signedIn={ctx !== null} />
      <Reading cases={exhibit.cases} />
      <SealedLetter findings={EXHIBIT_FINDINGS} questions={exhibit.cases.length} failed={exhibit.failed} rules={exhibit.rules} partner="Northgate IT" client={JUNIPER.name} />
      <section data-scene="rest" className="px-4 py-[22svh] text-[15px] sm:px-8">
        <h2 className="mx-auto max-w-md text-center font-sans! text-[15px] tracking-normal!" style={{ fontWeight: 400, lineHeight: 1.5 }}>
          You can do this for every client. <span className="text-muted">Four steps, in plain words.</span>
        </h2>
        <ol className="mx-auto mt-[16svh] max-w-xl">
          {STEPS.map((s) => (
            <li key={s.title} className="step grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-6 py-[7svh]">
              <span data-rest="" className="size-11" />
              <p className="text-2xl leading-snug">
                <span className="serif text-[1.9rem]">{s.title}</span>
                <span className="mt-2 block text-[15px] leading-[1.55] text-muted">{s.text}</span>
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section data-scene="stop" className="flex min-h-svh flex-col justify-between px-4 pb-6 pt-[18svh] text-[15px] sm:px-8">
        <div className="text-center">
          <p className="mx-auto max-w-md text-muted">
            <span className="text-ink">Find out what your clients&apos; chatbots are saying.</span> Before their customers do.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link href={ctx ? "/clients" : "/sign-in"} className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-paper no-underline hover:bg-pine">
              {ctx ? "Open your workspace" : "Sign in and run an audit"}
            </Link>
            <Link href="/demo/juniper" className="inline-flex min-h-11 items-center text-muted no-underline hover:text-ink">
              Talk to the bakery&apos;s bot
            </Link>
          </div>
        </div>
        <p className="serif text-center text-[19.5vw] leading-none tracking-[-0.045em]" style={{ whiteSpace: "nowrap" }} aria-label="Fieldwork">
          <span data-glass="">Fieldwork</span>
          <span data-stop="" className="seal-plain ml-[0.03em] inline-block size-[0.17em] rounded-full bg-ink" />
        </p>
        <p className="text-center text-[13px] text-muted">Juniper Bakehouse and Northgate IT are made up for the demo. Fieldwork does not give legal or insurance advice.</p>
      </section>
    </main>
  );
}
