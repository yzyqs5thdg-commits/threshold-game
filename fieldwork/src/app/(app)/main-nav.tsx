"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/clients", label: "Clients", also: "/audits" },
  { href: "/laws", label: "Laws" },
  { href: "/settings/branding", label: "Branding" },
];

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap items-baseline gap-x-6 text-sm">
      {LINKS.map((l) => {
        const active = pathname.startsWith(l.href) || (l.also ? pathname.startsWith(l.also) : false);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`py-1 no-underline ${active ? "font-medium text-ink shadow-[0_2px_0_var(--color-ink)]" : "text-ink/75 hover:text-ink"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
