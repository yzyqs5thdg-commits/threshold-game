import Link from "next/link";
import { redirect } from "next/navigation";
import { getCtx } from "@/lib/session";
import { SignInForm } from "./sign-in-form";
import { SignInStage } from "./stage";

export const metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await getCtx()) redirect("/clients");
  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(0,1.5fr)_minmax(26rem,1fr)]">
      <SignInStage />
      <div className="flex flex-col justify-between gap-10 px-4 py-6 sm:px-10 lg:px-12">
        <Link href="/" className="serif text-3xl leading-none no-underline">
          Fieldwork
        </Link>
        <div className="w-full max-w-md">
          <h1 className="text-6xl sm:text-7xl">Sign in</h1>
          <p className="mb-8 mt-4 text-muted">For partner staff. Clients do not need an account: they open the link you send them.</p>
          <SignInForm />
        </div>
        <p className="text-sm text-muted">Fieldwork does not give legal or insurance advice.</p>
      </div>
    </main>
  );
}
