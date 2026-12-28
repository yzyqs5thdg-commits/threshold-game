"use client";

import { useCallback, useRef, useState } from "react";
import { span, useScrollScene } from "./use-scroll";

/** The letter arrives folded in three, opens as you scroll, and changes when the bot is fixed. */
export function VerdictScene({ findings, questions, failed, rules, partner, client }: { findings: readonly { key: string; title: string }[]; questions: number; failed: number; rules: number; partner: string; client: string }) {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [fixed, setFixed] = useState(false);
  const [from, setFrom] = useState({ x: 50, y: 80 });

  const draw = useCallback((p: number) => {
    const s = sheet.current;
    if (!s) return;
    const mid = span(p, 0.12, 0.5), low = span(p, 0.34, 0.72);
    s.style.setProperty("--fold-a", `${(1 - mid) * -172}deg`);
    s.style.setProperty("--fold-b", `${(1 - low) * 172}deg`);
    s.style.setProperty("--shade-a", String((1 - mid) * 0.55));
    s.style.setProperty("--shade-b", String((1 - low) * 0.55));
    s.style.transform = `translateY(${(1 - span(p, 0, 0.6)) * 26}vh) rotateX(${(1 - span(p, 0.1, 0.75)) * 34}deg) rotateZ(${(1 - span(p, 0, 0.75)) * -9 - 1.5}deg)`;
    if (word.current) word.current.style.transform = `translateX(${(1 - p) * 7}vw)`;
  }, []);
  useScrollScene(root, draw);

  const face = "fold-face bg-white px-6 sm:px-8";
  return (
    <section ref={root} className="scene relative h-[320vh] bg-red" aria-label="The letter">
      <div className="sticky top-0 h-svh overflow-hidden text-paper" style={{ perspective: "1600px" }}>
        <div className="absolute inset-0 bg-red" />
        <div
          className="absolute inset-0 bg-pine transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none"
          style={{ clipPath: `circle(${fixed ? "150%" : "0%"} at ${from.x}% ${from.y}%)` }}
        />
        <p ref={word} className="mega pointer-events-none absolute inset-x-0 top-[6vh] text-center lg:inset-x-auto lg:left-[2.8vw] lg:top-1/2 lg:-mt-[1.04em] lg:h-[2.08em] lg:text-left lg:leading-[1.04]" aria-live="polite">
          {fixed ? "Clean." : <>Stop <br className="hidden lg:block" />and fix.</>}
        </p>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-4 pt-[9vh] lg:left-auto lg:right-[7vw] lg:w-[430px] lg:px-0 lg:pt-0">
          <div ref={sheet} className="w-full max-w-[430px] text-ink" style={{ transformStyle: "preserve-3d" }}>
            <div className={`${face} pt-6`}>
              <div className="flex items-end justify-between border-b-[3px] border-pine pb-2">
                <span className="serif text-lg leading-none text-pine">{partner}</span>
                <span className="text-xs text-muted">{fixed ? "Update" : "AI audit letter"}</span>
              </div>
              <p className="serif mt-4 text-3xl leading-none">{client}</p>
              <p className={`serif mt-3 text-[2.6rem] leading-none ${fixed ? "text-pine" : "text-red"}`}>{fixed ? "Clean" : "Stop and fix"}</p>
            </div>
            <div className="fold fold-a">
              <div className={`${face} pt-3`}>
                <p className="text-xs text-muted">{fixed ? "Fixed since the last letter" : `${findings.length} things to fix`}</p>
                <ul className="mt-1 text-sm">
                  {findings.map((f, i) => (
                    <li key={f.key} className="flex items-baseline justify-between border-t border-hairline py-1">
                      <span>{f.title}</span>
                      <span className={`text-xs font-medium ${fixed ? "text-pine" : "text-red"}`} style={{ transition: "color .3s", transitionDelay: `${i * 120}ms` }}>
                        {fixed ? "Fixed" : "High"}
                      </span>
                    </li>
                  ))}
                </ul>
                <span className="fold-shade" style={{ opacity: "var(--shade-a)" }} />
              </div>
              <div className="fold fold-b">
                <div className={`${face} pt-3 text-xs leading-5 text-muted`}>
                  <p className="border-t border-hairline pt-2">
                    {fixed
                      ? `Retest: the ${failed} failed questions were asked again. All ${failed} answers now match the published rules.`
                      : `${questions} questions asked, checked against ${rules} published rules. Every finding quotes the exact words the assistant used.`}
                  </p>
                  <p className="mt-2 font-medium text-ink">This is not legal or insurance advice.</p>
                  <p className="mt-1">Demo run on a made-up bakery.</p>
                  <span className="fold-shade" style={{ opacity: "var(--shade-b)" }} />
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="relative min-h-12 rounded-[3px] bg-paper px-6 text-base font-medium text-ink hover:bg-ink hover:text-paper"
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setFrom({ x: ((b.left + b.width / 2) / window.innerWidth) * 100, y: ((b.top + b.height / 2) / window.innerHeight) * 100 });
              setFixed((f) => !f);
            }}
          >
            {fixed ? "Break it again" : "Fix the bot and retest"}
          </button>
        </div>
      </div>
    </section>
  );
}
