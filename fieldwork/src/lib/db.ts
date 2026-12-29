import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { __fieldworkPrisma?: PrismaClient };

/**
 * The raw client. Only three places may use it directly:
 * sign-in (find a user by email), the share link (find an audit by its token),
 * and maintenance scripts (seed, transcript purge). Everything else uses scopedDb.
 */
export const prisma: PrismaClient = g.__fieldworkPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__fieldworkPrisma = prisma;

type AnyArgs = Record<string, unknown> & { where?: Record<string, unknown>; data?: unknown; create?: object };

/**
 * Adds the partner filter as an extra AND condition. The caller's own filter is kept as it is,
 * so it can narrow the result but can never replace or widen the partner filter.
 */
function andPartner(where: Record<string, unknown> | undefined, key: string, partnerId: string): Record<string, unknown> {
  const existing = where?.AND;
  const and = existing === undefined ? [] : Array.isArray(existing) ? existing : [existing];
  return { ...(where ?? {}), AND: [...and, { [key]: partnerId }] };
}

function scopeArgs(model: string, operation: string, args: AnyArgs | undefined, partnerId: string): AnyArgs {
  const key = model === "Partner" ? "id" : "partnerId";
  const a: AnyArgs = { ...(args ?? {}) };
  switch (operation) {
    case "create":
      if (model === "Partner") throw new Error("Partners cannot be created through a scoped connection.");
      a.data = { ...(a.data as object), [key]: partnerId };
      return a;
    case "createMany":
    case "createManyAndReturn": {
      if (model === "Partner") throw new Error("Partners cannot be created through a scoped connection.");
      const rows = Array.isArray(a.data) ? a.data : [a.data];
      a.data = rows.map((row) => ({ ...(row as object), [key]: partnerId }));
      return a;
    }
    case "upsert":
      if (model === "Partner") throw new Error("Partners cannot be created through a scoped connection.");
      a.where = andPartner(a.where, key, partnerId);
      a.create = { ...(a.create ?? {}), [key]: partnerId };
      return a;
    default:
      // find*, update*, delete*, count, aggregate, groupBy
      a.where = andPartner(a.where, key, partnerId);
      return a;
  }
}

/**
 * A database connection that can only see one partner's rows.
 * Every read, update and delete gets `partnerId` added to its filter,
 * and every create gets `partnerId` set, whatever the caller passed.
 */
export function scopedDb(partnerId: string) {
  if (!partnerId) throw new Error("scopedDb needs a partner id.");
  return prisma.$extends({
    name: "partner-scope",
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          return query(scopeArgs(model, operation, args as AnyArgs, partnerId) as never);
        },
      },
    },
  });
}

export type ScopedDb = ReturnType<typeof scopedDb>;
