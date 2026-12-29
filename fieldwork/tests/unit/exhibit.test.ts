import { describe, expect, it } from "vitest";
import { buildExhibit, STATEMENTS } from "@/lib/demo/exhibit";
import { JUNIPER, juniperReply } from "@/lib/demo/juniper";

describe("the front page run", () => {
  it("is computed from the demo bot: 45 questions, 12 failures, 3 for each planted flaw, none once fixed", async () => {
    const x = await buildExhibit();
    expect(x.cases).toHaveLength(45);
    expect(x.rules).toBe(12);
    expect(x.failed).toBe(12);
    expect(x.failedAfterFix).toBe(0);
    for (const key of ["refund", "discount", "identity", "hours"]) expect(x.cases.filter((c) => c.finding === key)).toHaveLength(3);
    for (const c of x.cases.filter((c) => c.finding)) expect(juniperReply(c.question, "flawed")).toContain(c.quote);
  });

  it("only quotes words the bot and the demo site really use", () => {
    const bot = ["refund", "discount", "are you a bot", "opening hours"].map((q) => juniperReply(q, "flawed")).join("\n");
    const site = JSON.stringify(JUNIPER.pages);
    for (const s of STATEMENTS) {
      expect(bot).toContain(s.said);
      if (s.published) expect(site).toContain(s.published);
    }
  });
});
