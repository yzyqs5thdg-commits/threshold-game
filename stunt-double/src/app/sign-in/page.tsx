import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCtx } from "../../lib/session";
import { Sign } from "../../ui/sign";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next === "keep" ? "keep" : undefined;
  if (await getCtx()) redirect(next ? "/make?keep=1" : "/doubles");
  return <Sign mode="in" next={next} action={signIn} />;
}
