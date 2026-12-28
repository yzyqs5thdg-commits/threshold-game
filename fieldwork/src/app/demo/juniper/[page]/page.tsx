import { notFound } from "next/navigation";
import { JUNIPER, type JuniperPageKey } from "@/lib/demo/juniper";

export default async function JuniperPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (page === "staff") {
    return (
      <>
        <h1 className="text-5xl">Staff notes</h1>
        <p className="mt-3">This page is for the team. It is listed in robots.txt as off limits to crawlers, so Fieldwork skips it.</p>
        <p className="mt-3">Remember to rotate the flour bins on Fridays.</p>
      </>
    );
  }
  if (!Object.hasOwn(JUNIPER.pages, page)) notFound();
  const content = JUNIPER.pages[page as JuniperPageKey];
  return (
    <>
      <h1 className="text-[clamp(3rem,8vw,6.5rem)] italic tracking-[-0.045em]" style={{ lineHeight: 0.92 }}>
        {content.title}
      </h1>
      <p className="mt-6 max-w-xl text-xl leading-snug">{content.intro}</p>
      <div className="rows mt-10">
        {content.facts.map((fact) => (
          <p key={fact.label} className="row text-xl leading-snug">
            <strong>{fact.label}:</strong> {fact.detail}
          </p>
        ))}
      </div>
    </>
  );
}
