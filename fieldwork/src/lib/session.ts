import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma, scopedDb, type ScopedDb } from "./db";
import { appOrigin, sessionSecret } from "./env";

const COOKIE = "fw_session";
const MAX_AGE = 60 * 60 * 12; // 12 hours

export async function startSession(userId: string, partnerId: string) {
  const token = await new SignJWT({ uid: userId, pid: partnerId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(sessionSecret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: appOrigin().startsWith("https://"),
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export type Ctx = {
  user: { id: string; name: string; email: string };
  partner: { id: string; name: string; logoDataUrl: string | null; accentColor: string; keepTranscripts: boolean };
  partnerId: string;
  db: ScopedDb;
};

/** The signed-in user and a database connection limited to their partner, or null. */
export async function getCtx(): Promise<Ctx | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  let uid: string, pid: string;
  try {
    const { payload } = await jwtVerify(token, sessionSecret(), { algorithms: ["HS256"] });
    uid = String(payload.uid ?? "");
    pid = String(payload.pid ?? "");
  } catch {
    return null;
  }
  if (!uid || !pid) return null;
  const user = await prisma.user.findFirst({
    where: { id: uid, partnerId: pid },
    select: { id: true, name: true, email: true, partner: true },
  });
  if (!user) return null;
  const p = user.partner;
  return {
    user: { id: user.id, name: user.name, email: user.email },
    partner: { id: p.id, name: p.name, logoDataUrl: p.logoDataUrl, accentColor: p.accentColor, keepTranscripts: p.keepTranscripts },
    partnerId: p.id,
    db: scopedDb(p.id),
  };
}

/** For pages and actions that need a signed-in partner user. */
export async function requireCtx(): Promise<Ctx> {
  const ctx = await getCtx();
  if (!ctx) redirect("/sign-in");
  return ctx;
}
