"use client";

import Link from "next/link";
import { useState } from "react";
import { Lens, type Layers } from "./lens";

export type Statement = Layers & { key: string; tab: string; said: string; published: string | null };

export function Hero({ statements, signedIn }: { statements: readonly Statement[]; signedIn: boolean }) {
  const [index, setIndex] = useState(0);
  const [flood, setFlood] = useState(false);
  const s = statements[index];
  return (
    <section className="relative h-svh min-h-[620px] overflow-hidden bg-ink">
      <Lens
        items={statements}
        index={index}
        flood={flood}
        roomY={0.61}
        centerY={0.45}
        smallY={0.33}
        className="absolute inset-0"
        label={`The demo chatbot said: ${s.said} ${s.published ? `The bakery's site says: ${s.published}` : "The bakery's site says nothing of the kind."}`}
      />
      {/* White type in "difference" stays readable over the dark layer, the paper layer and the glass. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 text-white mix-blend-difference sm:p-[2.8vw] sm:pt-6">
        <header className="flex items-baseline justify-between gap-4">
          <p className="serif text-2xl leading-none sm:text-3xl">Fieldwork</p>
          <Link href={signedIn ? "/clients" : "/sign-in"} className="pointer-events-auto py-2 text-sm underline">
            {signedIn ? "Open your workspace" : "Partner sign in"}
          </Link>
        </header>
        <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-end">
          <h1 className="max-w-[27ch] text-xl leading-snug sm:text-2xl">
            Your client&apos;s chatbot is making promises. Fieldwork checks them against the rules the business actually published.
          </h1>
          <div>
            <p className="min-h-[2.9em] max-w-xl text-sm leading-snug" aria-live="polite">
              <span className="opacity-60">{flood ? "The site says " : "The bot said "}</span>
              {flood ? (s.published ? <>&ldquo;{s.published}&rdquo;</> : "nothing of the kind.") : <>&ldquo;{s.said}&rdquo;</>}
            </p>
            <div className="pointer-events-auto mt-3 flex flex-wrap items-center gap-x-5 border-t border-white/40 text-sm">
              {statements.map((x, i) => (
                <button
                  key={x.key}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => {
                    setIndex(i);
                    setFlood(false);
                  }}
                  className={`-mt-px min-h-11 border-t-2 ${i === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  {x.tab}
                </button>
              ))}
              <button type="button" aria-pressed={flood} onClick={() => setFlood((f) => !f)} className="ml-auto min-h-11 underline">
                {flood ? "Show the lie" : "Show the truth"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
