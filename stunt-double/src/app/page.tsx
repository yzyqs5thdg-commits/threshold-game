import { redirect } from "next/navigation";
import { getCtx } from "../lib/session";

/** The tool is the front door. Owners with a saved double go to it, everyone else starts one. */
export default async function Page() { redirect((await getCtx()) ? "/doubles" : "/make"); }
