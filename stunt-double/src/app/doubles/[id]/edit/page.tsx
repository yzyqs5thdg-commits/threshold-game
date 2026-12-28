import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDouble } from "../../../../lib/doubles";
import { requireCtx } from "../../../../lib/session";
import { Bar } from "../../../../ui/front";
import { EditHere } from "../../../../ui/home";

export const metadata: Metadata = { title: "Edit the answers" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireCtx(), d = await getDouble(db, (await params).id);
  if (!d) notFound();
  return <EditHere id={d.id} business={d.business} bar={<Bar home="/doubles?list=1"><a href={`/doubles/${d.id}`} className="keep">Back to the double</a></Bar>} />;
}
