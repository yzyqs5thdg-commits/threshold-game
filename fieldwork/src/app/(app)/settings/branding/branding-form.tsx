"use client";

import { useActionState } from "react";
import { saveBrandingAction } from "../../../actions";
import { SubmitButton } from "@/components/submit-button";

type Partner = { name: string; logoDataUrl: string | null; accentColor: string; keepTranscripts: boolean };

export function BrandingForm({ partner }: { partner: Partner }) {
  const [state, action] = useActionState(saveBrandingAction, undefined);
  return (
    <form action={action} className="panel space-y-5">
      {state?.error ? (
        <p role="alert" className="notice notice-error">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p role="status" className="notice notice-ok">
          {state.ok}
        </p>
      ) : null}
      <div>
        <label className="label" htmlFor="name">
          Your business name
        </label>
        <input className="input" id="name" name="name" defaultValue={partner.name} required maxLength={80} />
      </div>
      <div>
        <label className="label" htmlFor="logo">
          Logo
        </label>
        {partner.logoDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={partner.logoDataUrl} alt="Current logo" className="mb-2 h-12 w-auto max-w-full" />
        ) : (
          <p className="hint mb-2">No logo yet. Letters show your name instead.</p>
        )}
        <input className="input" id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" />
        <p className="hint">PNG, JPG or WebP, under 300 KB.</p>
        {partner.logoDataUrl ? (
          <label className="mt-2 flex min-h-11 items-center gap-3">
            <input type="checkbox" name="removeLogo" className="size-5 accent-pine" />
            <span>Remove the logo</span>
          </label>
        ) : null}
      </div>
      <div>
        <label className="label" htmlFor="accentColor">
          Accent color
        </label>
        <input id="accentColor" name="accentColor" type="color" defaultValue={partner.accentColor} className="h-11 w-20 rounded-[3px] border border-[#b5ad9d] bg-white p-1" />
        <p className="hint">Used for the rule under your name and the verdict box on letters.</p>
      </div>
      <fieldset className="border-t border-hairline pt-4">
        <legend className="label">Chat transcripts</legend>
        <p className="hint mb-2">
          Full test transcripts are deleted 30 days after an audit. The short quotes that findings rely on are kept. Emails, phone numbers and card-like numbers are removed before anything is saved.
        </p>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="keepTranscripts" defaultChecked={partner.keepTranscripts} className="size-5 shrink-0 accent-pine" />
          <span>Keep full transcripts longer than 30 days</span>
        </label>
      </fieldset>
      <SubmitButton pendingLabel="Saving">Save</SubmitButton>
    </form>
  );
}
