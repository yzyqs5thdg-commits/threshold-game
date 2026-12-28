import Link from "next/link";
import { JUNIPER } from "@/lib/demo/juniper";

export default function JuniperHome() {
  return (
    <>
      <h1 className="text-5xl">Bread worth getting up for</h1>
      <p className="mt-4 max-w-xl text-lg">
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
