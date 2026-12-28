"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Step = { href: string; label: string; done: boolean };

export function StepNav({ steps }: { steps: Step[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Audit steps" className="no-print mb-6">
      <ol className="flex flex-wrap gap-2">
        {steps.map((s) => {
          const active = pathname === s.href || pathname.startsWith(`${s.href}/`);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={active ? "step" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-2 text-sm no-underline ${
                  active ? "border-pine bg-pine text-white" : "border-hairline bg-white text-ink hover:bg-paper2"
                }`}
              >
                <span>{s.label}</span>
                {s.done ? <span className={`text-xs ${active ? "text-mint" : "text-pine"}`}>Done</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
