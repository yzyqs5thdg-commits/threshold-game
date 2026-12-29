"use client";

import { useActionState } from "react";
import { createClientAction } from "../../../actions";
import { SubmitButton } from "@/components/submit-button";

type Option = { id: string; name: string };

export function NewClientForm({ jurisdictions, uses }: { jurisdictions: Option[]; uses: Option[] }) {
  const [state, action] = useActionState(createClientAction, undefined);
  return (
    <form action={action} className="panel space-y-5">
      {state?.error ? (
        <p role="alert" className="notice notice-error">
          {state.error}
        </p>
      ) : null}
      <div>
        <label className="label" htmlFor="name">
          Client name
        </label>
        <input className="input" id="name" name="name" required maxLength={120} />
      </div>
      <div>
        <label className="label" htmlFor="website">
          Website
        </label>
        <input className="input" id="website" name="website" required placeholder="https://example.com" inputMode="url" />
        <p className="hint">The public site where the client publishes its prices, hours and policies.</p>
      </div>
      <fieldset>
        <legend className="label">Where it operates</legend>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
          {jurisdictions.map((j) => (
            <label key={j.id} className="flex min-h-11 items-center gap-3">
              <input type="checkbox" name="jurisdictions" value={j.id} className="size-5 shrink-0 accent-pine" />
              <span>{j.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Kinds of AI it uses</legend>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
          {uses.map((u) => (
            <label key={u.id} className="flex min-h-11 items-center gap-3">
              <input type="checkbox" name="uses" value={u.id} className="size-5 shrink-0 accent-pine" />
              <span>{u.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <SubmitButton pendingLabel="Saving">Add client</SubmitButton>
    </form>
  );
}
