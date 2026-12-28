import { describe, expect, it } from "vitest";
import { contrast, skyAt } from "@/stage/hours";
import { DUSK } from "@/ui/builder";

describe("the sky", () => {
  it("keeps text readable at every hour a screen rests on", () => {
    // Idle, builder steps, sections of the front page, robberies, fixes, morning.
    const rests = [17, ...DUSK, 20, 24, 24.5, 25, 25.5, 26, 26.5, 28, 32];
    for (const h of rests) { const s = skyAt(h); expect(contrast(s.ink, s.ground), `ink at ${h}`).toBeGreaterThanOrEqual(4.5); expect(contrast(s.soft, s.ground), `soft at ${h}`).toBeGreaterThanOrEqual(4.5); }
  });
});
