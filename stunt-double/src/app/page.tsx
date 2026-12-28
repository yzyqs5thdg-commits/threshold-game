import { getCtx } from "../lib/session";
import { Bar, Front } from "../ui/front";

export default async function Page() {
  const signedIn = !!(await getCtx());
  return <Front makeHref="/make" bar={<Bar><a href="#how">How it works</a>{signedIn ? <a href="/doubles" className="keep">Your doubles</a> : <a href="/sign-in" className="keep">Sign in</a>}</Bar>} />;
}
