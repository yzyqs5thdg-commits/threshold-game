import { night, type NightReport, type Progress } from "../engine/night";
import type { Trick } from "../engine/share";
import type { Business } from "../engine/types";
import { makeWorker } from "./make-worker";

/** Runs a night in the browser, off the main thread where possible, in slices where not. */
export function runNightHere(biz: Business, o: { tricks?: Trick[]; onProgress: (p: Progress) => void }): { done: Promise<NightReport>; stop: () => void } {
  let stopped = false, worker: Worker | null = null;
  const slices = () => new Promise<NightReport>((resolve) => {
    const g = night(biz, { tricks: o.tricks });
    const next = () => { if (stopped) return; const s = g.next(); if (s.done) resolve(s.value); else { o.onProgress(s.value); setTimeout(next, 16); } };
    next();
  });
  const done = new Promise<NightReport>((resolve, reject) => {
    try { worker = makeWorker(); } catch { void slices().then(resolve); return; }
    let heard = false;
    worker.onmessage = (e: MessageEvent<{ progress?: Progress; report?: NightReport }>) => { heard = true; if (stopped) return; if (e.data.progress) o.onProgress(e.data.progress); if (e.data.report) { worker?.terminate(); resolve(e.data.report); } };
    worker.onerror = (e) => { e.preventDefault(); worker?.terminate(); if (stopped) return; if (heard) reject(new Error("The night stopped partway through.")); else void slices().then(resolve, reject); };
    worker.postMessage({ biz, tricks: o.tricks });
  });
  return { done, stop: () => { stopped = true; worker?.terminate(); } };
}
