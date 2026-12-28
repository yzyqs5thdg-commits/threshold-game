"use client";

import Link from "next/link";
import { useState } from "react";
import { setSound } from "./sound";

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

/** `appLinks` is off in the stand-alone copy of this page, where there is no app to link to. */
export function Opening({ statements, signedIn, appLinks = true }: { statements: readonly Statement[]; signedIn: boolean; appLinks?: boolean }) {
  const [index, setIndex] = useState(0);
  const [truth, setTruth] = useState(false);
  const [sound, setOn] = useState(false);
  const [first, setFirst] = useState(true);
  const s = statements[index];
  return (
    <section data-scene="lens" data-ground="#d3ece4" className="relative flex h-svh min-h-[600px] flex-col justify-between px-4 py-5 text-[15px] sm:px-8 sm:py-7">
      <header className="flex items-baseline justify-between gap-4">
        <p className="font-medium">Fieldwork</p>
        <div className="flex items-baseline gap-5 text-ink/70">
          <button
            type="button"
            aria-pressed={sound}
            className="min-h-11 hover:text-ink"
            onClick={() => {
              setSound(!sound);
              setOn(!sound);
            }}
          >
            Sound {sound ? "on" : "off"}
          </button>
          {appLinks ? (
            <Link href={signedIn ? "/clients" : "/sign-in"} className="text-ink no-underline hover:underline">
              {signedIn ? "Open your workspace" : "Partner sign in"}
            </Link>
          ) : null}
        </div>
      </header>

      <div className="relative text-center">
        <p data-see="" className="mb-5 text-ink/70 sm:mb-8">A bakery&apos;s chatbot told a customer</p>
        {first ? (
          <span aria-hidden="true" className="typing">
            <i />
            <i />
            <i />
          </span>
        ) : null}
        <p key={`${s.key}-${truth}`} className="serif text-[clamp(2.6rem,min(14vw,15svh),11rem)] leading-[0.94] tracking-[-0.04em] md:text-[clamp(4rem,min(11vw,19svh),12rem)]">
          <Lines over={s.lie} under={s.truth} truth={truth} wait={first ? INTRO : 0} />
        </p>
        <p data-see="" className="mx-auto mt-6 min-h-[3em] max-w-lg text-ink/70 sm:mt-9" aria-live="polite">
          {truth ? (s.published ? <>The bakery&apos;s own site: &ldquo;{s.published}&rdquo;</> : "The bakery's own site says nothing of the kind.") : <>&ldquo;{s.said}&rdquo;</>}
        </p>
      </div>

      <footer className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <h1 className="max-w-[30ch] font-sans! text-[15px] tracking-normal!" style={{ fontWeight: 400, lineHeight: 1.5 }}>
          Chatbots make promises. <span className="text-ink/70">Fieldwork checks them against the rules the business actually published.</span>
        </h1>
        <div className="flex flex-wrap items-center gap-x-5 sm:justify-center">
          {statements.map((x, i) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={i === index}
              className={`min-h-11 ${i === index ? "text-ink underline underline-offset-[6px]" : "text-ink/70 hover:text-ink"}`}
              onClick={() => {
                setFirst(false);
                setIndex(i);
                setTruth(false);
              }}
            >
              {x.tab}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={truth}
          className="min-h-11 text-left text-ink/70 hover:text-ink sm:text-right"
          onClick={() => {
            setFirst(false);
            setTruth((v) => !v);
          }}
        >
          {truth ? "Show what it said" : "Show the truth"}
        </button>
      </footer>
    </section>
  );
}
