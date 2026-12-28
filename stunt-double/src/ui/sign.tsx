"use client";
import { useActionState } from "react";
import type { FormState } from "../app/actions";
import { skyVars } from "../stage/hours";
import { sample } from "../engine/samples";
import { Bar } from "./front";
import { Model } from "./model";

const BAKERY = sample("halloran");

export function Sign({ mode, next, action }: { mode: "in" | "up"; next?: string; action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, submit, busy] = useActionState(action, undefined), up = mode === "up", keeping = next === "keep";
  const other = `${up ? "/sign-in" : "/sign-up"}${keeping ? "?next=keep" : ""}`;
  return (
    <main className="sign beside" style={skyVars(20)}>
      <Bar />
      <Model business={BAKERY} hour={20} />
      <div>
        <h1>{up ? (keeping ? "Keep your double" : "Make an account") : "Sign in"}</h1>
        <p className="lead">{up ? "We will save your double and send the crew in every night. You see what they managed each morning." : "See what the crew managed last night."}</p>
        <form action={submit}>
          {next && <input type="hidden" name="next" value={next} />}
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete={up ? "new-password" : "current-password"} minLength={up ? 10 : 1} required />{up && <p>At least 10 characters.</p>}</div>
          {state?.error && <p className="problem" role="alert">{state.error}</p>}
          <button className="btn btn-crew" disabled={busy}>{busy ? "One moment" : up ? "Make my account" : "Sign in"}</button>
        </form>
        <p>{up ? "Already have an account?" : "New here?"} <a href={other}>{up ? "Sign in" : "Make an account"}</a></p>
      </div>
    </main>
  );
}
