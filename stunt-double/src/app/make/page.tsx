import type { Metadata } from "next";
import { getCtx } from "../../lib/session";
import { Bar } from "../../ui/front";
import { MakeHere } from "../../ui/home";

export const metadata: Metadata = { title: "Make your double" };
export default async function Page({ searchParams }: { searchParams: Promise<{ keep?: string }> }) {
  const signedIn = !!(await getCtx());
  return <MakeHere signedIn={signedIn} keepNow={(await searchParams).keep === "1"} bar={<Bar>{signedIn ? <a href="/doubles" className="keep">Your doubles</a> : <a href="/sign-in" className="keep">Sign in</a>}</Bar>} />;
}
