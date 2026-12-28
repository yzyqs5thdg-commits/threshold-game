import { PageTitle } from "@/components/ui";
import { requireCtx } from "@/lib/session";
import { BrandingForm } from "./branding-form";

export const metadata = { title: "Branding" };

export default async function BrandingPage() {
  const ctx = await requireCtx();
  return (
    <>
      <PageTitle title="Branding" lead="Your name, logo and one accent color. They appear on every letter you send." />
      <BrandingForm partner={ctx.partner} />
    </>
  );
}
