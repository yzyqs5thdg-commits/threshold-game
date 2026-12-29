"use client";

import { useEffect, useRef, useState } from "react";
import type { ExhibitCase } from "@/lib/demo/exhibit";
import { setSound } from "./sound";

/**
 * Every question of the demo run in one long list. The drop runs down the middle: questions go in,
 * judged answers come out. The good ones stay small. The bad ones are set large, with what the
 * business really says beneath, and the drop takes in a little more red from each.
 */
export function Reading({ cases, truth }: { cases: ExhibitCase[]; truth: Record<string, string> }) {
  const root = useRef<HTMLElement>(null);
  const [n, setN] = useState(0);
  const [sound, setOn] = useState(false);
  useEffect(() => {
    const el = root.current!;
    const on = (e: Event) => setN((e as CustomEvent<number>).detail);
    el.addEventListener("passed", on);
    return () => el.removeEventListener("passed", on);
  }, []);
  const bad = cases.slice(0, n).filter((c) => c.finding).length;
  return (
    <section ref={root} id="example" data-scene="read" data-ground="#f4f7f6" className="px-4 pb-[34svh] pt-[18svh] text-[15px] sm:px-8" aria-label="The demo run, question by question">
      <p className="serif mx-auto max-w-4xl text-center text-[clamp(2.1rem,5.6vw,5rem)] leading-[1] tracking-[-0.035em]">
        Here is one we ran earlier.
      </p>
      <p className="mx-auto mt-6 max-w-[38rem] text-center text-lg leading-snug sm:text-xl sm:leading-snug">
        Juniper Bakehouse is a made-up bakery with a faulty chatbot. Fieldwork asked it {cases.length} questions. Scroll to see each answer. Wrong ones are in red, with what the website really says.
      </p>
      <p className="mt-3 text-center">
        <button
          type="button"
          aria-pressed={sound}
          className="min-h-11 underline"
          onClick={() => {
            setSound(!sound);
            setOn(!sound);
          }}
        >
          {sound ? "Turn sound off" : "Turn sound on"}
        </button>
      </p>
      <div className="sticky top-0 z-10 mx-auto mt-[7svh] max-w-6xl bg-(--ground) py-4" aria-hidden="true">
        <p className="flex justify-between whitespace-nowrap tabular-nums md:grid md:grid-cols-[minmax(0,1fr)_10rem_minmax(0,1.5fr)]">
          <span className="pl-14 text-muted md:pl-0 md:text-right">{n} of {cases.length} asked</span>
          <span className="text-center text-pine">{n - bad} right</span>
          <span className="text-right text-[#9f2b1f] md:text-left">{bad} wrong</span>
        </p>
      </div>
      <div className="relative mx-auto max-w-6xl">
        <div data-rail="" className="absolute inset-y-0 left-0 w-8 md:left-[calc((100%-10rem)*0.4)] md:w-40">
          <span className="absolute inset-y-0 left-1/2 w-px bg-ink/15" />
        </div>
        <ol>
          {cases.map((c) => (
            <li key={c.id} data-row="" data-bad={c.finding ? "yes" : "no"} data-done="no" className="read-row grid pl-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:items-center md:gap-x-40 md:pl-0">
              <p className="read-q md:text-right">{c.question}</p>
              {c.finding ? (
                <div className="read-a">
                  <p className="serif text-[clamp(1.6rem,3.3vw,3rem)] leading-[1.04] tracking-[-0.025em] text-[#b03225]">{c.quote}</p>
                  <p className="mt-2 text-ink">{truth[c.finding]}</p>
                </div>
              ) : (
                <p className="read-a">{c.quote}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
