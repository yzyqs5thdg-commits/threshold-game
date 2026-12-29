import { redirect } from "next/navigation";
import "@fontsource-variable/martian-mono";
import { getCtx } from "../lib/session";
import { FrontHere } from "../ui/front-here";
import "../ui/front.css";

/** The website. Owners with a saved double go straight to it. */
export default async function Page() { if (await getCtx()) redirect("/doubles"); return <FrontHere />; }
