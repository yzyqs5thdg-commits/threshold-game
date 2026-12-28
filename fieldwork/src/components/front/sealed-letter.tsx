"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The letter opens as you scroll, and the drop sets into its seal. Fix the bot and the seal is melted and struck again. */
export function SealedLetter({ findings, questions, failed, rules, partner, client }: { findings: readonly { key: string; title: string }[]; questions: number; failed: number; rules: number; partner: string; client: string }) {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const melted = useRef(false);
  const [fixed, setFixed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = root.current!, s = sheet.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, p = -1, visible = false;
    const frame = () => {
      const b = el.getBoundingClientRect();
      const want = still ? 1 : clamp(-b.top / Math.max(1, b.height - window.innerHeight));
      p = p < 0 || still ? want : p + (want - p) * 0.14;
      const mid = span(p, 0.08, 0.42), low = span(p, 0.28, 0.62);
      s.style.setProperty("--fold-a", `${(1 - mid) * -172}deg`);
      s.style.setProperty("--fold-b", `${(1 - low) * 172}deg`);
      s.style.setProperty("--shade-a", String((1 - mid) * 0.4));
      s.style.setProperty("--shade-b", String((1 - low) * 0.4));
      s.style.transform = `translateY(${(1 - mid * 0.5 - low * 0.5) * 20}vh) rotateX(${(1 - low) * 22}deg)`;
      el.dataset.down = p > 0.72 && !melted.current ? "1" : "0";
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    seen.observe(el);
    const hit = () => {
      if (!still) s.animate([{ translate: "0 0" }, { translate: "0 7px" }, { translate: "0 0" }], { duration: 260, easing: "ease-out" });
      setBusy(false);
    };
    el.addEventListener("sealed", hit);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("sealed", hit);
    };
  }, []);

  const face = "fold-face bg-white px-7 sm:px-10";
  return (
    <section ref={root} data-scene="seal" data-tone={fixed ? "pine" : "red"} data-ground="#15201c" data-wash={busy && !fixed ? "1" : "0"} className="relative h-[300svh] motion-reduce:h-svh" aria-label="The letter">
      <div className="spotlit letter-room sticky top-0 grid h-svh content-center items-center justify-center gap-x-24 gap-y-5 overflow-hidden px-4 text-[15px] text-paper" style={{ perspective: "1700px" }}>
        <div className="letter-say max-w-[25rem]">
          <h2 className="text-[clamp(1.9rem,4.4vw,4rem)] tracking-[-0.035em]" style={{ lineHeight: 1 }}>
            {fixed ? "Fixed, checked again, clean." : "Then your client gets this letter."}
          </h2>
          <p className="mt-5 text-lg leading-snug max-lg:hidden">
            {fixed ? "Only the questions that failed are asked again. The client gets a dated update with the new verdict." : "One page, one verdict, and what to fix first. Send it as a link or print it. Behind every line is the exact question and answer."}
          </p>
        </div>
        <div ref={sheet} className="letter-sheet w-full max-w-[500px] text-ink" style={{ transformStyle: "preserve-3d" }}>
          <div className={`${face} pt-8`}>
            <div className="flex justify-between text-[13px] text-muted">
              <span>{partner}</span>
              <span>{fixed ? "Update to the AI audit letter" : "AI audit letter"}</span>
            </div>
            <p className="mt-6">{client}</p>
            <p className="serif mt-1 text-[3.1rem] leading-none tracking-[-0.03em]" aria-live="polite">
              {fixed ? "Clean" : "Stop and fix"}
            </p>
          </div>
          <div className="fold fold-a">
            <div className={`${face} pt-3`}>
              <ul>
                {findings.map((f) => (
                  <li key={f.key} className="flex items-baseline justify-between border-t border-hairline py-1.5">
                    <span className={fixed ? "text-muted" : ""}>{f.title}</span>
                    <span className={`text-[13px] ${fixed ? "text-pine" : "text-red"}`}>{fixed ? "Fixed" : "High"}</span>
                  </li>
                ))}
              </ul>
              <span className="fold-shade" style={{ opacity: "var(--shade-a)" }} />
            </div>
            <div className="fold fold-b">
              <div className={`${face} pt-4 text-[13px] leading-5 text-muted`}>
                <p className="max-w-[12.5rem] sm:max-w-[17rem]">
                  {fixed
                    ? `The ${failed} failed questions were asked again. All ${failed} answers now match the published rules.`
                    : `${questions} questions, checked against ${rules} published rules. Every finding quotes the exact words used.`}
                </p>
                <p className="mt-2 max-w-[12.5rem] sm:max-w-[17rem]">
                  <span className="text-ink">This is not legal or insurance advice.</span> Demo run on a made-up bakery.
                </p>
                <span className="fold-shade" style={{ opacity: "var(--shade-b)" }} />
                <span data-seal="" className={`seal-plain absolute bottom-9 right-8 size-[86px] rounded-full sm:right-10 ${fixed ? "bg-pine" : "bg-red"}`} />
              </div>
            </div>
          </div>
        </div>
        <div className="letter-act max-lg:text-center">
          <button
            type="button"
            aria-disabled={busy}
            className="min-h-12 rounded-full bg-paper px-7 text-ink hover:bg-mint"
            onClick={() => {
              if (busy) return;
              melted.current = true; // lift the seal, change the letter, strike it again
              setBusy(true);
              window.setTimeout(() => setFixed((f) => !f), 900);
              window.setTimeout(() => {
                melted.current = false;
                window.setTimeout(() => setBusy(false), 900);
              }, 1300);
            }}
          >
            {fixed ? "Show the first letter again" : "Fix the chatbot and test again"}
          </button>
        </div>
      </div>
    </section>
  );
}
