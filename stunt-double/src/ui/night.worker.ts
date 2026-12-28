import { night } from "../engine/night";
import type { Trick } from "../engine/share";
import type { Business } from "../engine/types";
self.onmessage = (e: MessageEvent<{ biz: Business; tricks?: Trick[]; seed?: number }>) => {
  const g = night(e.data.biz, e.data);
  for (;;) { const s = g.next(); if (s.done) { self.postMessage({ report: s.value }); return; } self.postMessage({ progress: s.value }); }
};
