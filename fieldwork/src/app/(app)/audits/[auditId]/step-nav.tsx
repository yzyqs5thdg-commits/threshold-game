"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Step = { href: string; label: string; done: boolean };

/** The audit as a row of segments: a bar above each step shows where you are and what is done. */
export function StepNav({ steps }: { steps: Step[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Audit steps" className="no-print mb-10">
      <ol className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
        {steps.map((s) => {
          const active = pathname === s.href || pathname.startsWith(`${s.href}/`);
          const bar = active ? "border-ink" : s.done ? "border-pine" : "border-hairline";
          return (
            <li key={s.href} className="min-w-0">
              <Link
                href={s.href}
                aria-current={active ? "step" : undefined}
                className={`group flex min-h-11 flex-col border-t-[3px] pt-2 text-sm leading-5 no-underline ${bar} ${active ? "font-medium text-ink" : "text-muted hover:text-ink"}`}
              >
                <span>{s.label}</span>
                {s.done ? <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-pine">Done</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
