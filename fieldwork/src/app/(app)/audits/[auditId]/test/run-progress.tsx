"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Progress = { total: number; done: number; pending: number; letterIssued?: boolean; error?: string };

/** Keeps asking the server to run the next few questions until none are left. */
export function RunProgress({ auditId, total, done }: { auditId: string; total: number; done: number }) {
  const router = useRouter();
  const [state, setState] = useState<Progress>({ total, done, pending: total - done });
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    // In development React mounts, unmounts and mounts again. The loop must
    // start once and keep going through that, so "alive" is flipped back on.
    alive.current = true;
    if (!started.current) {
      started.current = true;
      void (async () => {
        for (;;) {
          let data: Progress;
          try {
            const res = await fetch(`/api/audits/${auditId}/run`, { method: "POST" });
            data = (await res.json()) as Progress;
          } catch {
            data = { total: 0, done: 0, pending: 1, error: "The connection dropped. Reload the page to carry on." };
          }
          if (!alive.current) return;
          if (data.error) {
            setError(data.error);
            return;
          }
          setState(data);
          if (data.pending === 0) {
            if (data.letterIssued) router.push(`/audits/${auditId}/letter`);
            else router.refresh();
            return;
          }
        }
      })();
    }
    return () => {
      alive.current = false;
    };
  }, [auditId, router]);

  const pct = state.total > 0 ? Math.round((state.done / state.total) * 100) : 0;
  return (
    <div data-testid="run-progress">
      {error ? (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      ) : (
        <>
          <p className="text-sm" role="status">
            Asking and judging: {state.done} of {state.total} done.
          </p>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-paper2" aria-hidden="true">
            <div className="h-full bg-pine transition-all" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
