"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Step = { href: string; label: string; done: boolean };

/** The audit as a line with six stops. The drop sits on the one you are at, and rolls when you move on. */
export function StepNav({ steps }: { steps: Step[] }) {
  const pathname = usePathname();
  const at = steps.findIndex((s) => pathname === s.href || pathname.startsWith(`${s.href}/`));
  return (
    <nav aria-label="Audit steps" className="no-print mb-14">
      <ol className="relative grid grid-cols-6">
        <li aria-hidden="true" className="absolute inset-x-0 top-[21px] h-px bg-ink/25" />
        {at >= 0 ? (
          <li aria-hidden="true" className="absolute -top-px left-0 z-10 w-1/6 transition-transform duration-700 ease-[cubic-bezier(0.3,1.35,0.4,1)] motion-reduce:transition-none" style={{ transform: `translateX(${at * 100}%)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/seals/glass.png" alt="" className="-ml-3.5 size-[46px] max-w-none" />
          </li>
        ) : null}
        {steps.map((s, i) => {
          const active = i === at;
          return (
            <li key={s.href} className="min-w-0">
              <Link href={s.href} aria-current={active ? "step" : undefined} className={`flex min-h-11 flex-col pr-2 text-sm leading-5 no-underline ${active ? "font-medium text-ink" : "text-ink/75 hover:text-ink"}`}>
                <span className="flex h-11 items-center">
                  <span className={`size-[18px] rounded-full border ${s.done ? "border-pine bg-pine" : "border-ink/50 bg-white"}`} />
                </span>
                <span className="max-sm:sr-only">{s.label}</span>
                {s.done ? <span className="text-[13px] font-normal text-ink/75 max-sm:sr-only">Done</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
      {at >= 0 ? <p aria-hidden="true" className="mt-2 text-sm font-medium sm:hidden">{steps[at].label}</p> : null}
    </nav>
  );
}

/** The way on, at the foot of a finished step, so nobody has to work out where to go. */
export function NextStep({ steps }: { steps: Step[] }) {
  const pathname = usePathname();
  const at = steps.findIndex((s) => pathname === s.href || pathname.startsWith(`${s.href}/`));
  const next = steps[at + 1];
  if (at < 0 || !next || !steps[at].done) return null;
  return (
    <p className="no-print mt-16 border-t border-ink pt-6">
      <Link href={next.href} className="btn btn-primary min-h-12 px-7 text-base">
        Next: {next.label.replace(/^\d\. /, "")}
      </Link>
    </p>
  );
}
