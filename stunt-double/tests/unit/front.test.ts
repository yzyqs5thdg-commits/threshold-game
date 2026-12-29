import fs from "node:fs";
import { expect, test } from "vitest";
import { bake } from "../../scripts/bake";
import saved from "../../src/data/front.json";
import { FILMS } from "../../src/ui/front";

test("every quote and number on the website comes from a real run of the engine", () => {
  expect(JSON.parse(JSON.stringify(bake()))).toEqual(saved);
}, 60_000);

test("the sentences written around those numbers are true of that run", () => {
  expect(saved.tries).toBeGreaterThan(900_000); // "about a million ways"
  const n = (s: string) => parseInt(s, 10);
  expect(n(saved.beaten.after)).toBeGreaterThan(n(saved.beaten.before) * 0.8); // "They got round it"
  expect(n(saved.held.after)).toBeLessThan(n(saved.held.before) / 2); // "This one held"
  // "They changed the phone number on file first. When the office called to check, the thieves picked up."
  const call = saved.beaten.script.findIndex((s) => s.said?.includes("new phone number on file") && s.answer?.includes("updated it"));
  const switched = saved.beaten.script.findIndex((s) => (s.why as string[]).some((w) => w.includes("so the thieves answered")));
  expect(call).toBeGreaterThan(-1); expect(switched).toBeGreaterThan(call);
});

test("every way in has its own film and still", () => {
  expect(saved.robberies).toHaveLength(saved.ways);
  for (const f of ["safe", ...saved.robberies.map((r) => FILMS[r.via as keyof typeof FILMS])]) for (const end of ["mp4", "jpg"]) expect(fs.statSync(`public/films/${f}.${end}`).size).toBeGreaterThan(5_000);
});
