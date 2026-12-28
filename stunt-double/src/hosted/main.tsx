/** The website and the tool as one web page with no server. Everything runs in the browser and nothing is sent anywhere. */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bar } from "../ui/bar";
import { Front } from "../ui/front";
import { Make } from "../ui/make";

declare global { interface Window { FILMS: Record<string, string> } }
// The films travel inside the page as text. Each one is turned back into a file the first time it is needed.
const made = new Map<string, string>();
const file = (name: string, type: string) => {
  let url = made.get(name);
  if (!url) { const s = atob(window.FILMS[name]!), bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); url = URL.createObjectURL(new Blob([bytes], { type })); made.set(name, url); }
  return url;
};
const source = (f: string) => ({ film: file(`${f}.mp4`, "video/mp4"), still: file(`${f}.jpg`, "image/jpeg") });

function App() {
  const here = () => location.hash === "#try", [tool, setTool] = useState(here);
  useEffect(() => { const on = () => { setTool(here()); if (here() || location.hash === "#home") scrollTo(0, 0); }; addEventListener("hashchange", on); return () => removeEventListener("hashchange", on); }, []);
  return tool ? <Make bar={<Bar home="#home" />} /> : <Front source={source} startHref="#try" start={() => { try { history.pushState(null, "", "#try"); } catch { /* some viewers do not allow it */ } setTool(true); scrollTo(0, 0); }} nightly={false} />;
}
createRoot(document.getElementById("app")!).render(<App />);
