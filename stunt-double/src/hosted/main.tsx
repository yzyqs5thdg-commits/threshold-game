/** The tool as one web page with no server. Everything runs in the browser and nothing is sent anywhere. */
import { createRoot } from "react-dom/client";
import { Bar } from "../ui/bar";
import { Make } from "../ui/make";

createRoot(document.getElementById("app")!).render(<Make bar={<Bar home="#" />} />);
