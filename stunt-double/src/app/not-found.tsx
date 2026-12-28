import { Bar } from "../ui/bar";

export default function NotFound() {
  return <main className="page"><Bar /><section><h1>Nothing here</h1><p className="lead">That page is not here, or it belongs to someone else.</p><p><a className="btn" href="/">Go to the start</a></p></section></main>;
}
