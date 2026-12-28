"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { parseBusiness } from "../engine/build";
import type { Business } from "../engine/types";
import { Builder, type BuilderProps } from "./builder";
import { Theater } from "./theater";

const DRAFT = "stunt-double-draft";
const load = (): Business | null => { try { return parseBusiness(JSON.parse(localStorage.getItem(DRAFT) ?? "null")); } catch { return null; } };
const store = (b: Business | null) => { try { if (b) localStorage.setItem(DRAFT, JSON.stringify(b)); else localStorage.removeItem(DRAFT); } catch { /* private window: the draft just is not kept */ } };

/** Build a double, rob it in the browser, then keep it. Nothing leaves the browser until the owner keeps it. */
export function Make({ bar, readSite, keep, keepLabel, keepNow }: { bar?: ReactNode; readSite?: BuilderProps["readSite"]; keep?: (b: Business) => Promise<string | void>; keepLabel?: string; /** Come back from signing up: save the draft straight away. */ keepNow?: boolean }) {
  const [draft, setDraft] = useState<Business | null | undefined>(undefined);
  const [robbing, setRobbing] = useState<Business | null>(null);
  const [saving, setSaving] = useState(false), [problem, setProblem] = useState("");
  const once = useRef(false);
  const save = async (b: Business) => {
    if (!keep) return;
    setSaving(true); setProblem(""); store(b);
    try { const said = await keep(b); if (said) { setProblem(said); setSaving(false); } } catch (e) { if (String((e as { digest?: string }).digest ?? "").startsWith("NEXT_REDIRECT")) throw e; setProblem("That did not save. Please try again."); setSaving(false); }
  };
  useEffect(() => {
    if (once.current) return; once.current = true;
    const d = load(); setDraft(d);
    if (keepNow && d) void save(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (draft === undefined || (keepNow && draft && !problem)) return <section className="theater builder" data-view="wait">{bar}<div className="theater-panel"><p role="status">{keepNow ? "Saving your double" : "Setting up"}</p></div></section>;
  if (robbing) return (
    <Theater business={robbing} auto bar={bar}
      intro={<><h2>Ready to rob {robbing.name}</h2></>}
      after={<>{keep && <button className="btn btn-crew btn-small" disabled={saving} onClick={() => void save(robbing)}>{saving ? "Saving" : keepLabel ?? "Keep this double"}</button>}<button className="btn btn-quiet" onClick={() => { setDraft(robbing); setRobbing(null); }}>Change the answers</button>{problem && <p role="alert">{problem}</p>}</>} />
  );
  return <Builder initial={draft ?? undefined} bar={bar} readSite={readSite} doneLabel="Rob it" onChange={store} onDone={(b) => { store(b); setRobbing(b); scrollTo(0, 0); }} />;
}
export const forgetDraft = () => store(null);
