"use client";

import Link from "next/link";
import { useState } from "react";

export type Statement = { key: string; tab: string; lie: readonly string[]; truth: readonly string[]; said: string; published: string | null };

export const INTRO = 1.35; // seconds of typing dots before they run together into the drop

/** Lines of type with other words underneath, for the glass to find. A line that starts with * is the one in dispute. */
export function Lines({ over, under, truth = false, wait = 0 }: { over: readonly string[]; under: readonly string[]; truth?: boolean; wait?: number }) {
  return (
    <>
      {over.map((line, i) => {
        const hot = line.startsWith("*");
        const below = under[i].replace(/^\*/, "");
        return (
          <span key={i} className="block">
            <span
              data-glass=""
              data-under={below}
              data-hot={hot ? "" : undefined}
              className={`rise inline-block whitespace-nowrap ${hot ? "italic" : ""} ${hot && truth ? "text-red" : ""}`}
              style={{ animationDelay: `${wait * 1000 + i * 80}ms` }}
            >
              {truth ? below : line.replace(/^\*/, "")}
            </span>
          </span>
        );
      })}
    </>
  );
}

/**
 * Says what Fieldwork is, who it is for and what comes out of it. Beside it, a real example: the demo
 * bakery's chat, with the business's own words underneath and the glass showing the true answer in place.
 * `questions` are the exact questions the demo run asked. `appLinks` is off in the stand-alone copy.
 */
export function Opening({ statements, questions, signedIn, appLinks = true }: { statements: readonly Statement[]; questions: Record<string, string>; signedIn: boolean; appLinks?: boolean }) {
  const [index, setIndex] = useState(0);
  const [first, setFirst] = useState(true);
  const s = statements[index];
  return (
    <section data-scene="lens" data-ground="#d3ece4" className="flex min-h-svh flex-col px-4 pb-10 pt-5 text-[15px] sm:px-8 sm:pt-7">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="serif text-[1.7rem] leading-none tracking-[-0.03em]">Fieldwork</p>
        <nav aria-label="This page" className="flex items-baseline gap-5">
          <a href="#how" className="hidden min-h-11 items-center no-underline hover:underline sm:inline-flex">
            How it works
          </a>
          <a href="#example" className="hidden min-h-11 items-center no-underline hover:underline sm:inline-flex">
            See an example
          </a>
          {appLinks ? (
            <Link href={signedIn ? "/clients" : "/sign-in"} className="inline-flex min-h-11 items-center underline">
              {signedIn ? "Open your workspace" : "Partner sign in"}
            </Link>
          ) : null}
        </nav>
      </header>

      <div className="mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-x-16 gap-y-12 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:pt-4">
        <div>
          <h1 className="text-[clamp(2.7rem,5.5vw,5.6rem)] tracking-[-0.04em]" style={{ lineHeight: 0.98 }}>
            Is your client&apos;s chatbot telling the truth?
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-snug sm:text-xl sm:leading-snug">
            Fieldwork is for IT companies that look after small businesses. It asks a client&apos;s chatbot what customers ask, checks each answer against the client&apos;s own website, and writes a one-page letter saying what to fix.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#how" className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-paper no-underline hover:bg-pine">
              See how it works
            </a>
            {appLinks ? (
              <Link href={signedIn ? "/clients" : "/sign-in"} className="inline-flex min-h-11 items-center underline">
                {signedIn ? "Go to your clients" : "Sign in and try the demo"}
              </Link>
            ) : null}
          </div>
        </div>

        <figure>
          <div className="overflow-hidden rounded-[26px] bg-[#ffe3a3] text-[#4a1d0f] shadow-[0_50px_80px_-50px_rgb(21_32_28/0.6)]">
            <figcaption className="flex items-baseline justify-between gap-4 px-6 pt-5 sm:px-8">
              <span className="serif text-xl italic">Juniper Bakehouse</span>
              <span className="text-[13px]">Chat, demo business</span>
            </figcaption>
            <div className="px-4 pb-6 pt-5 sm:px-8">
              <p className="ml-auto w-fit max-w-[85%] rounded-[22px] rounded-br-md bg-[#4a1d0f] px-5 py-3 text-base text-white">{questions[s.key]}</p>
              <p className="mb-1.5 mt-5 text-[13px]">The chatbot answers</p>
              <div data-paper="#ffffff" className="relative rounded-[22px] rounded-bl-md bg-white px-5 pb-5 pt-5 text-center text-ink sm:px-7">
                {first ? (
                  <span aria-hidden="true" className="typing">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : null}
                <p key={s.key} className="serif text-[clamp(2.5rem,11vw,4.3rem)] leading-[0.98] tracking-[-0.04em]">
                  <Lines over={s.lie} under={s.truth} wait={first ? INTRO : 0} />
                </p>
                <p data-see="" className="mt-4 text-sm text-muted">&ldquo;{s.said}&rdquo;</p>
              </div>
            </div>
            <div className="bg-pine px-6 py-5 text-white sm:px-8" aria-live="polite">
              <p className="text-[13px]">But the bakery&apos;s own website says</p>
              <p className="serif mt-1 min-h-[2.4em] text-[1.45rem] leading-[1.2]">{s.published ? <>&ldquo;{s.published}&rdquo;</> : s.key === "discount" ? "Nothing about a discount." : "Nothing about Maya. It is a chatbot, not a person."}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 px-1">
            <span>Four things it got wrong:</span>
            {statements.map((x, i) => (
              <button
                key={x.key}
                type="button"
                aria-pressed={i === index}
                className={`min-h-11 ${i === index ? "font-medium underline underline-offset-[6px]" : "hover:underline"}`}
                onClick={() => {
                  setFirst(false);
                  setIndex(i);
                }}
              >
                {x.tab}
              </button>
            ))}
          </div>
        </figure>
      </div>
    </section>
  );
}
