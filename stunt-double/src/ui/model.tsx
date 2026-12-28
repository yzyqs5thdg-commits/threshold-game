"use client";
import { useEffect, useRef, useState } from "react";
import type { Business } from "../engine/types";
import type { Stage } from "../stage/stage";

type Look = Parameters<Stage["look"]>[0];

/** The scale model on its own, for screens where nothing is being robbed. */
export function Model({ business, hour, look = "all" }: { business: Business; hour: number; look?: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), now = useRef({ hour, look });
  const [ready, setReady] = useState(false);
  // Only what can be seen in the model. Typing a name waits for a pause so the model does not flicker.
  const shape = `${business.kind}|${business.name}|${business.people.map((p) => p.roles.join()).join("/")}|${business.chatbot.on}`;
  const latest = useRef(business);
  useEffect(() => { latest.current = business; now.current = { hour, look }; });

  useEffect(() => {
    let gone = false;
    const t = setTimeout(() => void import("../stage/stage").then(({ createStage }) => {
      if (gone || !canvas.current) return;
      stage.current?.dispose();
      const s = createStage(canvas.current, latest.current, { still: true });
      stage.current = s; if (!s) return;
      s.frame(0, 0, innerWidth >= 900 ? 1 : 1.3); s.setHour(now.current.hour, 0); s.look(now.current.look, 0);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) s.wake();
      setReady(true);
    }, () => undefined), stage.current ? 350 : 0);
    return () => { gone = true; clearTimeout(t); };
  }, [shape]);
  useEffect(() => {
    const ro = new ResizeObserver(() => stage.current?.resize()); if (canvas.current) ro.observe(canvas.current);
    return () => { ro.disconnect(); stage.current?.dispose(); stage.current = null; };
  }, []);
  useEffect(() => { stage.current?.setHour(hour, 1.2); }, [hour]);
  useEffect(() => { stage.current?.look(look); }, [look]);
  return <canvas ref={canvas} className="theater-model" data-ready={ready} aria-hidden="true" />;
}
