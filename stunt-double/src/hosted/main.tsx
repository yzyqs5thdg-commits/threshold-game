/** The front page and the builder as a plain web page with no server. Nights run in the visitor's browser and nothing is sent anywhere. */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Bar, Front } from "../ui/front";
import { Make } from "../ui/make";

const where = () => (location.hash === "#make" ? "make" : "front");
function App() {
  const [at, setAt] = useState(where);
  useEffect(() => { const go = () => { const next = where(); setAt((was) => { if (was !== next && location.hash !== "#how") scrollTo(0, 0); return next; }); }; addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  if (at === "make") return <Make bar={<Bar home="#top"><a href="#top" className="keep">How it works</a></Bar>} />;
  return <Front makeHref="#make" bar={<Bar home="#top"><a href="#how">How it works</a><a href="#make" className="keep">Make your double</a></Bar>} />;
}
createRoot(document.getElementById("app")!).render(<App />);
