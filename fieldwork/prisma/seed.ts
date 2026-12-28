import { PrismaClient } from "@prisma/client";
import { loadLegalData } from "../src/lib/legal/data";
import { hashPassword } from "../src/lib/password";

/**
 * Seeds one demo partner, one user and three demo clients. Safe to run again.
 * The clients' places and kinds of AI use come from fieldwork-data.json.
 */

const prisma = new PrismaClient();

export const DEMO_EMAIL = "demo@fieldwork.test";
export const DEMO_PASSWORD = "fieldwork-demo";

async function main() {
  const origin = (process.env.APP_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");
  const legal = loadLegalData();
  const pick = (list: { id: string }[], ...indexes: number[]) =>
    JSON.stringify([...new Set(indexes.map((i) => list[i % Math.max(list.length, 1)]?.id).filter(Boolean))]);
  const j = legal.ok ? legal.data.jurisdictions : [];
  const u = legal.ok ? legal.data.uses : [];
  if (!legal.ok) {
    console.warn(`\n  Note: ${legal.reason}\n  Demo clients are created without places or kinds of AI use. Run the seed again once the file is in place.\n`);
  }

  await prisma.partner.upsert({
    where: { id: "demo-partner" },
    update: {},
    create: { id: "demo-partner", name: "Northgate IT", accentColor: "#0f5d4d" },
  });
  await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: { partnerId: "demo-partner", email: DEMO_EMAIL, name: "Demo User", passwordHash: await hashPassword(DEMO_PASSWORD) },
  });

  const clients = [
    { id: "demo-client-juniper", name: "Juniper Bakehouse", website: `${origin}/demo/juniper`, jurisdictions: pick(j, 0), uses: pick(u, 0, 1) },
    { id: "demo-client-alder", name: "Alder Street Dental", website: "https://alderstreetdental.example", jurisdictions: pick(j, 1), uses: pick(u, 1) },
    { id: "demo-client-harbor", name: "Harbor Cycle Works", website: "https://harborcycleworks.example", jurisdictions: pick(j, 0, 2), uses: pick(u, 0) },
  ];
  for (const c of clients) {
    await prisma.client.upsert({
      where: { id: c.id },
      update: { website: c.website, ...(legal.ok ? { jurisdictions: c.jurisdictions, uses: c.uses } : {}) },
      create: { ...c, partnerId: "demo-partner" },
    });
  }
  console.log(`Seeded demo partner "Northgate IT" with ${clients.length} clients.`);
  console.log(`Sign in with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
