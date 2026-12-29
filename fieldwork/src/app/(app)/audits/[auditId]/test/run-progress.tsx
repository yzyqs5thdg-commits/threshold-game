"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TestVerdictChip } from "@/components/verdict-chip";
import { VerdictField } from "./verdict-field";

type Judged = { id: string; question: string; quote: string; verdict: string };
type Progress = { total: number; done: number; pending: number; letterIssued?: boolean; error?: string; latest?: Judged[] };

const STEP_MS = 95; // how long each answer stays up before the next one lands

/**
 * Keeps asking the server to run the next few questions until none are left,
 * and shows each question and its verdict as it lands.
 */
export function RunProgress({ auditId, total, before }: { auditId: string; total: number; before: { id: string; verdict: string }[] }) {
  const router = useRouter();
  const [size, setSize] = useState(total);
  const [cells, setCells] = useState(before);
  const [now, setNow] = useState<Judged | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    // In development React mounts, unmounts and mounts again. The loop must
    // start once and keep going through that, so "alive" is flipped back on.
    alive.current = true;
    if (!started.current) {
      started.current = true;
      const pause = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : STEP_MS;
      let shown: Promise<void> = Promise.resolve();
      const show = async (list: Judged[]) => {
        for (const j of list) {
          if (!alive.current) return;
          setNow(j);
          setCells((c) => [...c, { id: j.id, verdict: j.verdict }]);
          if (pause) await new Promise((r) => setTimeout(r, pause));
        }
      };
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
          setSize(data.total);
          const list = data.latest ?? [];
          shown = shown.then(() => show(list));
          if (data.pending === 0) {
            await shown;
            if (!alive.current) return;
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

  return (
    <div data-testid="run-progress">
      {error ? (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      ) : (
        <div className="-mx-4 bg-ink px-4 py-6 text-paper sm:mx-0 sm:px-8 sm:py-8">
          <p className="text-sm text-paper/75" role="status">
            Asking and judging: {cells.length} of {size} done.
          </p>
          <div className="mt-4 min-h-[13.5rem] sm:min-h-[12.5rem]" aria-hidden="true">
            <p className="serif line-clamp-3 text-3xl leading-[1.05] sm:text-5xl">{now ? now.question : "Asking the first question."}</p>
            {now ? (
              <p className="mt-3 line-clamp-2 max-w-3xl text-paper/80">
                <TestVerdictChip verdict={now.verdict} onDark /> <span className="ml-2">&ldquo;{now.quote}&rdquo;</span>
              </p>
            ) : null}
          </div>
          <VerdictField cells={cells} total={size} live />
        </div>
      )}
    </div>
  );
}
