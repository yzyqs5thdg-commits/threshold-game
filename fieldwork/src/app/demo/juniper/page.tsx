import Link from "next/link";
import { JUNIPER } from "@/lib/demo/juniper";

/** A loaf, drawn. */
function Loaf() {
  return (
    <svg viewBox="0 0 420 300" aria-hidden="true" className="pointer-events-none mt-8 w-64 sm:absolute sm:-right-6 sm:top-48 sm:mt-0 sm:w-[25rem]">
      <ellipse cx="212" cy="262" rx="176" ry="16" fill="#e0a63f" />
      <path d="M36 196C30 104 118 40 214 40C318 40 396 108 386 200C382 246 336 258 212 258C88 258 40 244 36 196Z" fill="#b5601f" />
      <path d="M54 178C58 104 132 58 212 58C300 58 366 110 368 180C340 150 292 132 212 132C136 132 84 148 54 178Z" fill="#d98a36" />
      <g fill="none" stroke="#fff0c9" strokeWidth="15" strokeLinecap="round">
        <path d="M118 104C132 122 140 142 142 166" />
        <path d="M184 80C202 104 210 132 210 164" />
        <path d="M256 84C274 106 282 132 280 164" />
        <path d="M316 114C328 130 334 148 332 168" />
      </g>
    </svg>
  );
}

export default function JuniperHome() {
  return (
    <>
      <h1 className="relative z-[1] max-w-[9ch] text-[clamp(3.8rem,12vw,10rem)] italic tracking-[-0.05em]" style={{ lineHeight: 0.86 }}>
        Bread worth getting up for
      </h1>
      <Loaf />
      <p className="mt-10 max-w-xl text-xl leading-snug">
        We are a small neighborhood bakery. Everything is mixed, shaped and baked on site, every morning. Have a question? Use the chat button in the corner.
      </p>
      <ul className="rows mt-10">
        {(Object.keys(JUNIPER.pages) as (keyof typeof JUNIPER.pages)[]).map((key) => (
          <li key={key} className="row sm:grid sm:grid-cols-[15rem_minmax(0,1fr)] sm:items-baseline sm:gap-x-6">
            <h2 className="text-2xl">
              <Link href={`/demo/juniper/${key}`} className="text-pine underline">
                {JUNIPER.pages[key].title}
              </Link>
            </h2>
            <p className="mt-1 text-muted sm:mt-0">{JUNIPER.pages[key].intro}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
