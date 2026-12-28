import { Bar } from "../ui/front";
import { skyVars } from "../stage/hours";

export default function NotFound() {
  return <main className="sign" style={skyVars(24)}><Bar /><div><h1>Nothing here</h1><p className="lead">That page is not here, or it belongs to someone else.</p><p><a className="btn" href="/">Go to the start</a></p></div></main>;
}
