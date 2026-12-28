/** The website and the tool as one web page with no server. Everything runs in the browser and nothing is sent anywhere. */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bar } from "../ui/bar";
import { Front } from "../ui/front";
import { Make } from "../ui/make";

declare global { interface Window { STILLS: Record<string, string> } }
// The still pictures travel inside the page. Each film is its own file next to it, loaded the first time it is needed.
// If a film cannot be loaded, its still picture stays.
const films = new Map<string, string | undefined>();
const load = async (f: string, done: () => void) => {
  films.set(f, undefined);
  try { const got = await fetch(`films/${f}.mp4`); if (!got.ok) return; films.set(f, URL.createObjectURL(new Blob([await got.arrayBuffer()], { type: "video/mp4" }))); done(); } catch { /* the still picture stays */ }
};

function App() {
  const [, again] = useState(0), source = (f: string) => { if (!films.has(f)) void load(f, () => again((n) => n + 1)); return { film: films.get(f), still: window.STILLS[f]! }; };
  const here = () => location.hash === "#try", [tool, setTool] = useState(here);
  useEffect(() => { const on = () => { setTool(here()); if (here() || location.hash === "#home") scrollTo(0, 0); }; addEventListener("hashchange", on); return () => removeEventListener("hashchange", on); }, []);
  return tool ? <Make bar={<Bar home="#home" />} /> : <Front source={source} startHref="#try" start={() => { try { history.pushState(null, "", "#try"); } catch { /* some viewers do not allow it */ } setTool(true); scrollTo(0, 0); }} nightly={false} />;
}
createRoot(document.getElementById("app")!).render(<App />);
