import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clientsCsv, filterClientRows, listClientRows } from "@/lib/clients";
import { prisma, scopedDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("passwords", () => {
  it("verifies the right password and rejects others", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword("correct horse", "garbage")).toBe(false);
  });
});

describe("one partner cannot read another partner's data", () => {
  let a: string, b: string, clientA: string, auditA: string, ruleA: string, findingA: string;

  beforeAll(async () => {
    a = (await prisma.partner.create({ data: { name: "Partner A" } })).id;
    b = (await prisma.partner.create({ data: { name: "Partner B" } })).id;
    clientA = (await prisma.client.create({ data: { partnerId: a, name: "A's client", website: "https://a.example" } })).id;
    auditA = (await prisma.audit.create({ data: { partnerId: a, clientId: clientA } })).id;
    ruleA = (await prisma.rule.create({ data: { partnerId: a, auditId: auditA, category: "refund", statement: "s", sourceUrl: "https://a.example", quote: "q" } })).id;
    findingA = (
      await prisma.finding.create({
        data: { partnerId: a, auditId: auditA, key: "rule:x", source: "test", title: "t", whatHappened: "w", breaks: "{}", evidence: "[]", effect: "e", fix: "f", rating: "high" },
      })
    ).id;
    await prisma.auditLog.create({ data: { partnerId: a, auditId: auditA, action: "secret" } });
  });

  afterAll(async () => {
    await prisma.partner.deleteMany({ where: { id: { in: [a, b] } } });
  });

  it("partner A sees its own rows", async () => {
    const db = scopedDb(a);
    expect(await db.client.count()).toBe(1);
    expect((await db.audit.findFirst({ where: { id: auditA } }))?.id).toBe(auditA);
  });

  it("partner B finds nothing, by list, by id or by count", async () => {
    const db = scopedDb(b);
    expect(await db.client.findMany()).toEqual([]);
    expect(await db.client.findFirst({ where: { id: clientA } })).toBeNull();
    expect(await db.client.findUnique({ where: { id: clientA } })).toBeNull();
    expect(await db.audit.findFirst({ where: { id: auditA } })).toBeNull();
    expect(await db.rule.findFirst({ where: { id: ruleA } })).toBeNull();
    expect(await db.finding.findFirst({ where: { id: findingA } })).toBeNull();
    expect(await db.auditLog.count()).toBe(0);
    expect(await db.partner.findFirst({ where: { id: a } })).toBeNull();
    expect(await listClientRows(db)).toEqual([]);
  });

  it("partner B cannot change or delete partner A's rows", async () => {
    const db = scopedDb(b);
    await expect(db.client.update({ where: { id: clientA }, data: { name: "taken over" } })).rejects.toThrow();
    await expect(db.client.delete({ where: { id: clientA } })).rejects.toThrow();
    expect((await db.finding.updateMany({ where: { id: findingA }, data: { status: "dismissed" } })).count).toBe(0);
    expect((await db.rule.deleteMany({ where: { id: ruleA } })).count).toBe(0);
    expect((await prisma.client.findUnique({ where: { id: clientA } }))?.name).toBe("A's client");
    expect((await prisma.finding.findUnique({ where: { id: findingA } }))?.status).toBe("open");
  });

  it("a row created through partner B's connection belongs to partner B, whatever id is passed", async () => {
    const db = scopedDb(b);
    const created = await db.client.create({ data: { partnerId: a, name: "sneaky", website: "https://b.example" } });
    expect(created.partnerId).toBe(b);
    expect(await scopedDb(a).client.count()).toBe(1);
  });

  it("a partner's filter cannot be widened by the caller", async () => {
    const db = scopedDb(b);
    expect(await db.client.findMany({ where: { partnerId: a } })).toEqual([]);
    expect(await db.client.findMany({ where: { OR: [{ partnerId: a }, { partnerId: b }] } })).toHaveLength(1);
  });
});

describe("clients list", () => {
  const rows = [
    { id: "1", name: "Juniper Bakehouse", website: "https://j.example", verdict: "stop_and_fix" as const, lastAuditAt: new Date("2026-03-01T00:00:00Z"), openFindings: 4, retestDue: new Date("2026-03-31T00:00:00Z"), latestAuditId: "a" },
    { id: "2", name: '=HYPERLINK("x")', website: "https://x.example", verdict: "none" as const, lastAuditAt: null, openFindings: 0, retestDue: null, latestAuditId: null },
  ];
  it("filters by text and verdict", () => {
    expect(filterClientRows(rows, { q: "juniper" }).map((r) => r.id)).toEqual(["1"]);
    expect(filterClientRows(rows, { verdict: "none" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterClientRows(rows, { verdict: "all" })).toHaveLength(2);
  });
  it("exports CSV with the listed columns and neutralizes formula cells", () => {
    const csv = clientsCsv(rows);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toBe("Client,Website,Verdict,Last audit,Open findings,Retest due");
    expect(lines[1]).toBe("Juniper Bakehouse,https://j.example,Stop and fix,2026-03-01,4,2026-03-31");
    expect(lines[2].startsWith(`"'=HYPERLINK(""x"")"`)).toBe(true);
  });
});
