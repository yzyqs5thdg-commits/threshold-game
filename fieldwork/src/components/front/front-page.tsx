import Link from "next/link";
import { EXHIBIT_FINDINGS, STATEMENTS, type Exhibit } from "@/lib/demo/exhibit";
import { JUNIPER } from "@/lib/demo/juniper";
import { Glass } from "./glass";
import { INTRO, Opening } from "./opening";
import { Reading } from "./reading";
import { SealedLetter } from "./sealed-letter";
import { Steps } from "./steps";

/** The first question that caught each fault, word for word. */
const firstQuestions = (exhibit: Exhibit) => Object.fromEntries(STATEMENTS.map((s) => [s.key, exhibit.cases.find((c) => c.finding === s.key)?.question ?? ""]));

const TRUTH = Object.fromEntries(
  STATEMENTS.map((s) => [s.key, s.published ? `The site says: “${s.published}”` : s.truth.map((l) => l.replace(/^\*/, "")).join(" ")]),
);

export function FrontPage({ exhibit, signedIn, appLinks = true }: { exhibit: Exhibit; signedIn: boolean; appLinks?: boolean }) {
  const wrong = exhibit.cases.find((c) => c.finding === "refund")!;
  return (
    <main className="overflow-x-clip bg-(--ground)">
      <Glass wait={INTRO} />
      <Opening statements={STATEMENTS} questions={firstQuestions(exhibit)} signedIn={signedIn} appLinks={appLinks} />
      <Steps question={wrong.question} answer={wrong.quote} />
      <Reading cases={exhibit.cases} truth={TRUTH} />
      <SealedLetter findings={EXHIBIT_FINDINGS} questions={exhibit.cases.length} failed={exhibit.failed} rules={exhibit.rules} partner="Northgate IT" client={JUNIPER.name} />
      <section data-scene="stop" data-ground="#7fd0bd" className="flex min-h-svh flex-col justify-between px-4 pb-6 pt-[16svh] text-[15px] sm:px-8">
        <div className="text-center">
          <p className="serif mx-auto max-w-3xl text-[clamp(2.1rem,5vw,4.4rem)] leading-[1] tracking-[-0.035em]">Find out what your clients&apos; chatbots are saying. Before their customers do.</p>
          {appLinks ? (
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href={signedIn ? "/clients" : "/sign-in"} className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-paper no-underline hover:bg-pine">
                {signedIn ? "Open your workspace" : "Sign in and try the demo"}
              </Link>
              <Link href="/demo/juniper" className="inline-flex min-h-11 items-center underline">
                Try the bakery&apos;s chatbot yourself
              </Link>
            </div>
          ) : null}
        </div>
        <p className="serif text-center text-[19.5vw] leading-none tracking-[-0.045em]" style={{ whiteSpace: "nowrap" }} aria-label="Fieldwork">
          <span data-glass="" data-under="Find out.">Fieldwork</span>
          <span data-stop="" className="seal-plain ml-[0.03em] inline-block size-[0.17em] rounded-full bg-ink" />
        </p>
        <p className="text-center text-[13px]">Juniper Bakehouse and Northgate IT are made up for the demo. Fieldwork does not give legal or insurance advice.</p>
      </section>
    </main>
  );
}
