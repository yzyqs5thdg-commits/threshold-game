import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../../src/lib/password";

/** A second partner with one client, one audit, one finding and one letter. Fixed ids so tests can ask for them. */
const prisma = new PrismaClient();

async function main() {
  await prisma.partner.create({ data: { id: "rival-partner", name: "Rival IT" } });
  await prisma.user.create({ data: { partnerId: "rival-partner", email: "rival@fieldwork.test", name: "Rival User", passwordHash: await hashPassword("rival-password") } });
  await prisma.client.create({ data: { id: "rival-client", partnerId: "rival-partner", name: "Rival Secret Client", website: "https://rival-secret.example" } });
  await prisma.audit.create({
    data: { id: "rival-audit", partnerId: "rival-partner", clientId: "rival-client", permissionDecided: true, permissionGranted: true, round: 1, shareToken: "rival-share-token-0123456789abcdef" },
  });
  await prisma.finding.create({
    data: { id: "rival-finding", partnerId: "rival-partner", auditId: "rival-audit", key: "check:ai_disclosure", source: "test", title: "Rival secret finding", whatHappened: "w", breaks: "{\"laws\":[]}", evidence: "[]", effect: "e", fix: "f", rating: "high" },
  });
  await prisma.answer.create({
    data: { id: "rival-answer", partnerId: "rival-partner", auditId: "rival-audit", controlId: "ctl-chat-records", question: "q", response: "no", note: "Rival secret note", fileName: "secret.txt", filePath: "rival/secret.txt" },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
