import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { loadLegalData, parseLegalData } from "@/lib/legal/data";
import { computeScope } from "@/lib/legal/scope";

const fixture = fs.readFileSync("tests/fixtures/fieldwork-data.fixture.json", "utf8");

describe("legal data loader", () => {
  it("loads the file and exposes the checked-on date", () => {
    const res = loadLegalData();
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.data.checkedOn).toBe("2026-01-15");
  });
  it("rejects a file with the wrong shape instead of guessing", () => {
    expect(parseLegalData("{}").ok).toBe(false);
    expect(parseLegalData("not json").ok).toBe(false);
  });
  it("rejects a control that points at a law that is not in the file", () => {
    const data = JSON.parse(fixture);
    data.controls[0].lawIds = ["no-such-law"];
    const res = parseLegalData(JSON.stringify(data));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toContain("no-such-law");
  });
});

describe("scope", () => {
  const res = parseLegalData(fixture);
  if (!res.ok) throw new Error(res.reason);
  const data = res.data;

  it("puts a control in scope when one of its laws covers the place and the use", () => {
    const scope = computeScope(data, { jurisdictions: ["fx-north"], uses: ["fx-customer-chat"] });
    const inScope = scope.filter((d) => d.inScope).map((d) => d.controlId);
    expect(inScope).toEqual(["ctl-answers-match-rules", "ctl-says-it-is-ai", "ctl-offers-a-human", "ctl-no-outside-promises", "ctl-chat-records", "ctl-staff-review"]);
    expect(scope.find((d) => d.controlId === "ctl-marketing-labels")?.inScope).toBe(false);
  });
  it("leaves out laws for other places or other uses", () => {
    const scope = computeScope(data, { jurisdictions: ["fx-south"], uses: ["fx-booking"] });
    const inScope = scope.filter((d) => d.inScope).map((d) => d.controlId);
    expect(inScope).toEqual(["ctl-chat-records", "ctl-staff-review"]); // only the law that covers every use
  });
  it("gives every decision a reason", () => {
    const scope = computeScope(data, { jurisdictions: ["fx-island"], uses: ["fx-marketing"] });
    expect(scope).toHaveLength(data.controls.length);
    for (const d of scope) expect(d.reason.length).toBeGreaterThan(10);
    const marketing = scope.find((d) => d.controlId === "ctl-marketing-labels")!;
    expect(marketing.inScope).toBe(true);
    expect(marketing.lawIds).toEqual(["fx-law-4"]);
    expect(marketing.reason).toContain("Fixture Law 4");
  });
});
