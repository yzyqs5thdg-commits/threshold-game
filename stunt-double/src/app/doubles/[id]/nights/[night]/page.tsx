import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readReport } from "../../../../../lib/doubles";
import { requireCtx } from "../../../../../lib/session";
import { Bar } from "../../../../../ui/front";
import { NightHere } from "../../../../../ui/home";

export const metadata: Metadata = { title: "An earlier night" };
export default async function Page({ params }: { params: Promise<{ id: string; night: string }> }) {
  const { id, night } = await params, { db } = await requireCtx();
  const n = await db.night.findFirst({ where: { id: night, doubleId: id, status: "done" } }), report = readReport(n?.report ?? null);
  if (!report) notFound();
  return <NightHere report={report} bar={<Bar home="/doubles?list=1"><a href={`/doubles/${id}#nights`} className="keep">Back to the double</a></Bar>} />;
}
