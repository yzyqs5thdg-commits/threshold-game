import type { ScopedDb } from "./db";

/** Writes one line to the audit log. `detail` must be plain data. */
export async function logAction(
  db: ScopedDb,
  entry: { partnerId: string; auditId?: string | null; userId?: string | null; action: string; detail?: Record<string, unknown> },
) {
  await db.auditLog.create({
    data: {
      partnerId: entry.partnerId,
      auditId: entry.auditId ?? null,
      userId: entry.userId ?? null,
      action: entry.action,
      detail: JSON.stringify(entry.detail ?? {}),
    },
  });
}
