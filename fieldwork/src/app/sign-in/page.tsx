import { redirect } from "next/navigation";
import { getCtx } from "@/lib/session";
import { SignInForm } from "./sign-in-form";

export const metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await getCtx()) redirect("/clients");
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <p className="serif text-2xl text-pine">Fieldwork</p>
      <h1 className="mt-2 text-4xl">Sign in</h1>
      <p className="mt-2 text-muted">For partner staff. Clients do not need an account: they open the link you send them.</p>
      <div className="card mt-6">
        <SignInForm />
      </div>
    </main>
  );
}
