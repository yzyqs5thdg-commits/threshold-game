import type { Metadata } from "next";
import { FrontPage } from "@/components/front/front-page";
import { buildExhibit } from "@/lib/demo/exhibit";
import { getCtx } from "@/lib/session";

export const metadata: Metadata = { title: { absolute: "Fieldwork: AI audits for small businesses" } };

export default async function Home() {
  const [ctx, exhibit] = await Promise.all([getCtx(), buildExhibit()]);
  return <FrontPage exhibit={exhibit} signedIn={ctx !== null} />;
}
