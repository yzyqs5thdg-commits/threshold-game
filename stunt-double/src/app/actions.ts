"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { FACT_KEYS } from "../engine/build";
import { prisma } from "../lib/db";
import { Refused, adopt, answer, createDouble, queueNight, removeDouble, saveDouble, setNightly, undo } from "../lib/doubles";
import { tooMany } from "../lib/limit";
import { hashPassword, verifyPassword } from "../lib/password";
import { endSession, requireCtx, startSession } from "../lib/session";
import { readSite } from "../lib/site/read";
import type { SiteReading } from "../ui/builder";

export type FormState = { error?: string; email?: string } | undefined;
const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const id = (f: FormData) => text(f, "id");
/** Only ever goes back to a page of ours. */
const next = (f: FormData) => (text(f, "next") === "keep" ? "/make?keep=1" : "/doubles");

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, "email").trim().toLowerCase(), password = text(f, "password");
  if (!z.email().max(200).safeParse(email).success) return { error: "That email address does not look right.", email };
  if (password.length < 10 || password.length > 200) return { error: "Use a password of at least 10 characters.", email };
  if (tooMany("signup", 20, 3_600_000)) return { error: "Too many new accounts right now. Try again in an hour.", email };
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return { error: "There is already an account with that email. Sign in instead.", email };
  const org = await prisma.org.create({ data: {} });
  const user = await prisma.user.create({ data: { orgId: org.id, email, passwordHash: await hashPassword(password) } });
  await startSession(user.id, org.id);
  redirect(next(f));
}

/** Compared against when there is no such account, so the answer takes the same time either way. */
const NOBODY = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;
export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, "email").trim().toLowerCase(), password = text(f, "password");
  if (tooMany(`signin:${email}`, 8, 900_000)) return { error: "Too many tries. Wait 15 minutes and try again.", email };
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await verifyPassword(password.slice(0, 200), user?.passwordHash ?? NOBODY);
  if (!user || !ok) return { error: "That email and password do not match an account.", email };
  await startSession(user.id, user.orgId);
  redirect(next(f));
}

export async function signOut() {
  await endSession();
  redirect("/");
}

/** Saves a new double. Returns a sentence if it could not. */
export async function keepDouble(raw: unknown): Promise<string | void> {
  const { db, org } = await requireCtx();
  let made: string;
  try { made = await createDouble(db, org.id, raw); } catch (e) { if (e instanceof Refused) return e.message; throw e; }
  revalidatePath("/doubles");
  redirect(`/doubles/${made}`);
}
export async function changeDouble(doubleId: string, raw: unknown): Promise<string | void> {
  const { db } = await requireCtx();
  try { await saveDouble(db, String(doubleId), raw); } catch (e) { if (e instanceof Refused) return e.message; throw e; }
  revalidatePath(`/doubles/${doubleId}`);
  redirect(`/doubles/${doubleId}`);
}

export async function startNight(doubleId: string): Promise<string> {
  const { db, org } = await requireCtx();
  return queueNight(db, org.id, String(doubleId));
}
export async function didThis(doubleId: string, control: string) {
  const { db, org } = await requireCtx();
  await adopt(db, org.id, String(doubleId), String(control));
  revalidatePath(`/doubles/${doubleId}`);
}
export async function undoThis(f: FormData) {
  const { db } = await requireCtx();
  await undo(db, id(f), text(f, "change"));
  revalidatePath(`/doubles/${id(f)}`);
}
export async function answerThis(doubleId: string, key: string, value: unknown) {
  const { db } = await requireCtx(), k = z.enum(FACT_KEYS).safeParse(key);
  if (!k.success) return;
  try { await answer(db, String(doubleId), k.data, value); } catch (e) { if (!(e instanceof Refused)) throw e; }
  revalidatePath(`/doubles/${doubleId}`);
}
export async function nightly(f: FormData) {
  const { db } = await requireCtx();
  await setNightly(db, id(f), text(f, "on") === "1");
  revalidatePath(`/doubles/${id(f)}`);
}
export async function seenAlert(f: FormData) {
  const { db } = await requireCtx();
  await db.alert.updateMany({ where: { id: text(f, "alert") }, data: { seenAt: new Date() } });
  revalidatePath(`/doubles/${id(f)}`);
}
export async function deleteDouble(f: FormData) {
  const { db } = await requireCtx();
  if (text(f, "sure") === "yes") await removeDouble(db, id(f));
  revalidatePath("/doubles");
  redirect("/doubles?list=1");
}
export async function setSharing(f: FormData) {
  const { db, org } = await requireCtx();
  await db.org.updateMany({ where: { id: org.id }, data: { shares: text(f, "on") === "1" } });
  revalidatePath("/doubles");
}
export async function deleteAccount(f: FormData) {
  const { db, org } = await requireCtx();
  if (text(f, "sure") !== "yes") redirect("/doubles?list=1");
  await db.org.deleteMany({ where: { id: org.id } });
  await endSession();
  redirect("/");
}

export async function lookAtSite(url: string): Promise<SiteReading> {
  if (tooMany("site", 60, 3_600_000)) return { ok: false, message: "A lot of sites are being read right now. Try again later, or answer by hand.", pages: 0, seen: [] };
  return readSite(String(url).slice(0, 300));
}
