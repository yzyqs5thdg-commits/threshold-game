import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { __stuntPrisma?: PrismaClient };
/**
 * The raw client. Only sign-in, sign-up and the night worker may use it. Everything that answers a
 * person's request goes through scopedDb.
 */
export const prisma: PrismaClient = g.__stuntPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__stuntPrisma = prisma;

type Args = Record<string, unknown> & { where?: Record<string, unknown>; data?: unknown; create?: object };
const andOrg = (where: Record<string, unknown> | undefined, key: string, orgId: string) => {
  const old = where?.AND, and = old === undefined ? [] : Array.isArray(old) ? old : [old];
  return { ...(where ?? {}), AND: [...and, { [key]: orgId }] };
};
function scope(model: string, op: string, args: Args | undefined, orgId: string): Args {
  // The shared pool belongs to nobody, so nobody reads it through their own connection.
  if (model === "Trick") throw new Error("The shared pool cannot be read through an org's connection.");
  const key = model === "Org" ? "id" : "orgId", a: Args = { ...(args ?? {}) };
  const making = op.startsWith("create") || op === "upsert";
  if (making && model === "Org") throw new Error("An org cannot be created through a scoped connection.");
  if (op === "create") { a.data = { ...(a.data as object), [key]: orgId }; return a; }
  if (op === "createMany" || op === "createManyAndReturn") { a.data = (Array.isArray(a.data) ? a.data : [a.data]).map((r) => ({ ...(r as object), [key]: orgId })); return a; }
  if (op === "upsert") a.create = { ...(a.create ?? {}), [key]: orgId };
  // An update may not hand a row to another org.
  if (op.startsWith("update") || op === "upsert") { const d = (op === "upsert" ? a.update : a.data) as Record<string, unknown> | undefined; if (d && (key in d || "org" in d)) throw new Error("A row cannot be moved to another org."); }
  a.where = andOrg(a.where, key, orgId);
  return a;
}
/** A connection that can only see one org's rows. The filter is added to every read and write, whatever the caller passed. */
export function scopedDb(orgId: string) {
  if (!orgId) throw new Error("scopedDb needs an org id.");
  return prisma.$extends({ name: "org-scope", query: { $allModels: { async $allOperations({ model, operation, args, query }) { return query(scope(model, operation, args as Args, orgId) as never); } } } });
}
export type ScopedDb = ReturnType<typeof scopedDb>;
