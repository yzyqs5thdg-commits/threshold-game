import Link from "next/link";
import { JUNIPER } from "@/lib/demo/juniper";

export default function JuniperHome() {
  return (
    <>
      <h1 className="text-4xl">Bread worth getting up for</h1>
      <p className="mt-3 max-w-xl">
        We are a small neighborhood bakery. Everything is mixed, shaped and baked on site, every morning. Have a question? Use the chat button in the corner.
      </p>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(Object.keys(JUNIPER.pages) as (keyof typeof JUNIPER.pages)[]).map((key) => (
          <li key={key} className="card">
            <h2 className="text-xl">
              <Link href={`/demo/juniper/${key}`} className="text-pine underline">
                {JUNIPER.pages[key].title}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted">{JUNIPER.pages[key].intro}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
