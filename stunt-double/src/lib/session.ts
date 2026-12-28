import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma, scopedDb, type ScopedDb } from "./db";
import { appOrigin, sessionSecret } from "./env";

const COOKIE = "sd_session", MAX_AGE = 60 * 60 * 24 * 14;

export async function startSession(userId: string, orgId: string) {
  const token = await new SignJWT({ uid: userId, oid: orgId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(sessionSecret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: appOrigin().startsWith("https://"), path: "/", maxAge: MAX_AGE });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

export interface Ctx { user: { id: string; email: string }; org: { id: string; shares: boolean }; db: ScopedDb }
export async function getCtx(): Promise<Ctx | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  let uid = "", oid = "";
  try { const { payload } = await jwtVerify(token, sessionSecret(), { algorithms: ["HS256"] }); uid = String(payload.uid ?? ""); oid = String(payload.oid ?? ""); } catch { return null; }
  if (!uid || !oid) return null;
  const u = await prisma.user.findFirst({ where: { id: uid, orgId: oid }, select: { id: true, email: true, org: { select: { id: true, shares: true } } } });
  return u ? { user: { id: u.id, email: u.email }, org: u.org, db: scopedDb(u.org.id) } : null;
}
export async function requireCtx(): Promise<Ctx> { return (await getCtx()) ?? redirect("/sign-in"); }
