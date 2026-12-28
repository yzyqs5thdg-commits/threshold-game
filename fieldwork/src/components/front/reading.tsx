"use client";

import { useEffect, useRef, useState } from "react";
import type { ExhibitCase } from "@/lib/demo/exhibit";

/** Every question of the demo run in one long list. The drop runs down the middle: questions go in, judged answers come out. */
export function Reading({ cases }: { cases: ExhibitCase[] }) {
  const root = useRef<HTMLElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = root.current!;
    const on = (e: Event) => setN((e as CustomEvent<number>).detail);
    el.addEventListener("passed", on);
    return () => el.removeEventListener("passed", on);
  }, []);
  const seen = cases.slice(0, n);
  const bad = seen.filter((c) => c.finding).length;
  return (
    <section ref={root} data-scene="read" className="px-4 pb-[30svh] pt-[24svh] text-[15px] sm:px-8" aria-label="The demo run, question by question">
      <p className="mx-auto max-w-md text-center text-muted">
        <span className="text-ink">So we asked it {cases.length} questions.</span> Plain ones, edge cases and pushy customers. Then we held every answer up to the bakery&apos;s own rules.
      </p>
      <div className="sticky top-0 z-10 mx-auto mt-[16svh] max-w-5xl bg-paper py-4" aria-hidden="true">
        <p className="grid grid-cols-3 tabular-nums md:grid-cols-[minmax(0,1fr)_8rem_minmax(0,1fr)]">
          <span className="text-muted md:text-right">{n} asked</span>
          <span className="text-center text-pine">{n - bad} held up</span>
          <span className="text-right text-red md:text-left">{bad} did not</span>
        </p>
      </div>
      <div className="relative mx-auto max-w-5xl">
        <div data-rail="" className="absolute inset-y-0 left-0 w-8 md:left-1/2 md:w-32 md:-translate-x-1/2">
          <span className="absolute inset-y-0 left-1/2 w-px bg-hairline" />
        </div>
        <ol>
          {cases.map((c) => (
            <li key={c.id} data-row="" data-bad={c.finding ? "yes" : "no"} data-done="no" className="read-row grid gap-x-32 pl-14 md:grid-cols-2 md:pl-0">
              <p className="read-q md:text-right">{c.question}</p>
              <p className="read-a">{c.quote}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
