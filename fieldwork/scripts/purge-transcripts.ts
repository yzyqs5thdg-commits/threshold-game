import { prisma } from "../src/lib/db";
import { purgeOldTranscripts } from "../src/lib/retention";

purgeOldTranscripts()
  .then((r) => console.log(`Deleted ${r.purged} old transcripts.`))
  .finally(() => prisma.$disconnect());
