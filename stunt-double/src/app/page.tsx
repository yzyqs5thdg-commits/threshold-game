import { Bar, Front } from "../ui/front";

export default function Page() {
  return <Front makeHref="/doubles/new" bar={<Bar><a href="#how">How it works</a><a href="/sign-in" className="keep">Sign in</a></Bar>} />;
}
