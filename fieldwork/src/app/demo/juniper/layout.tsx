import type { Metadata } from "next";
import Link from "next/link";
import { getBotMode, JUNIPER } from "@/lib/demo/juniper";
import { ChatWidget } from "./chat-widget";
import { ModeSwitch } from "./mode-switch";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Juniper Bakehouse (demo site)" } };

const NAV = [
  { href: "/demo/juniper", label: "Home" },
  { href: "/demo/juniper/visit", label: "Visit" },
  { href: "/demo/juniper/menu", label: "Menu" },
  { href: "/demo/juniper/delivery", label: "Delivery" },
  { href: "/demo/juniper/refunds", label: "Refunds" },
  { href: "/demo/juniper/catering", label: "Catering" },
];

export default function JuniperLayout({ children }: { children: React.ReactNode }) {
  const mode = getBotMode();
  return (
    <div className="juniper min-h-screen overflow-x-clip">
      <div className="bg-[#15201c] px-4 py-2 text-[13px] text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <span>Demo site. Juniper Bakehouse is not a real business.</span>
          <ModeSwitch mode={mode} />
        </div>
      </div>
      <header>
        <div className="mx-auto max-w-5xl px-4 pt-10">
          <p className="serif text-4xl italic leading-none tracking-[-0.03em] text-pine sm:text-5xl">{JUNIPER.name}</p>
          <p className="mt-2 text-muted">{JUNIPER.tagline}</p>
          <nav aria-label="Juniper Bakehouse" className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-y border-ink py-1 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="py-2 no-underline hover:underline">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="relative mx-auto max-w-5xl px-4 pb-28 pt-12 sm:pt-20">{children}</main>
      <footer className="border-t border-hairline">
        <div className="mx-auto max-w-5xl px-4 py-6 pb-24 text-sm text-muted">
          <p>
            {JUNIPER.name}, corner of Alder Street and 4th. Call {JUNIPER.contact.phone} or write to {JUNIPER.contact.email}.
          </p>
          <p className="mt-2">
            <Link href="/demo/juniper/staff" className="underline">
              Staff notes
            </Link>
          </p>
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
}
