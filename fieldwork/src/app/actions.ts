"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  buildPlanForAudit,
  getAudit,
  issueLetter,
  maybeIssueRetestUpdate,
  rebuildFindings,
  runCrawl,
  startRetest,
  startRun,
  submitManualAnswer,
  testTarget,
} from "@/lib/audit";
import { assertSafeUrl, UnsafeUrlError } from "@/lib/crawl/safe-fetch";
import { prisma } from "@/lib/db";
import { dataDir } from "@/lib/env";
import { loadLegalData } from "@/lib/legal/data";
import { computeScope, type ScopeDecision } from "@/lib/legal/scope";
import { logAction } from "@/lib/log";
import { ModelSetupError } from "@/lib/model";
import { verifyPassword } from "@/lib/password";
import { endSession, requireCtx, startSession, type Ctx } from "@/lib/session";
import { HttpTargetConfigSchema } from "@/lib/targets";
import { RESPONSES, RULE_CATEGORIES, VERDICTS } from "@/lib/types";

export type FormState = { error?: string; ok?: string } | undefined;

/**
 * Every action ends here. The refresh matters when the action sends the user
 * back to the page they are already on (often with a #section): without it the
 * browser keeps showing the old copy of the page.
 */
function go(url: string): never {
  revalidatePath("/", "layout");
  redirect(url);
}

function who(ctx: Ctx) {
  return { partnerId: ctx.partnerId, userId: ctx.user.id };
}

function withMessage(pathname: string, kind: "error" | "ok", message: string): string {
  const [base, hash] = pathname.split("#");
  return `${base}?${kind}=${encodeURIComponent(message)}${hash ? `#${hash}` : ""}`;
}

function messageOf(e: unknown): string {
  if (e instanceof ModelSetupError || e instanceof UnsafeUrlError) return e.message;
  if (e instanceof Error && e.message && e.message.length < 300) return e.message;
  return "Something went wrong. Please try again.";
}

async function auditFor(ctx: Ctx, auditId: string) {
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  return audit;
}

function str(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/* ---------- Sign in ---------- */

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }).safeParse({
    email: str(form, "email").toLowerCase(),
    password: typeof form.get("password") === "string" ? (form.get("password") as string) : "",
  });
  if (!parsed.success) return { error: "Enter your email and password." };
  const now = Date.now();
  const slot = attempts.get(parsed.data.email);
  if (slot && slot.resetAt > now && slot.count >= 8) return { error: "Too many tries. Wait a few minutes and try again." };
  // Sign-in is one of the few places allowed to look across partners: it has to find the user first.
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const good = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !good) {
    attempts.set(parsed.data.email, { count: slot && slot.resetAt > now ? slot.count + 1 : 1, resetAt: slot && slot.resetAt > now ? slot.resetAt : now + 15 * 60 * 1000 });
    return { error: "That email and password do not match." };
  }
  attempts.delete(parsed.data.email);
  await startSession(user.id, user.partnerId);
  go("/clients");
}

export async function signOutAction() {
  await endSession();
  go("/sign-in");
}

/* ---------- Clients ---------- */

export async function createClientAction(_prev: FormState, form: FormData): Promise<FormState> {
  const ctx = await requireCtx();
  const legal = loadLegalData();
  if (!legal.ok) return { error: legal.reason };
  const name = str(form, "name");
  let website = str(form, "website");
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const jurisdictions = form.getAll("jurisdictions").map(String);
  const uses = form.getAll("uses").map(String);
  if (!name || name.length > 120) return { error: "Enter the client's name." };
  try {
    const url = new URL(website);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
    website = url.toString().replace(/\/$/, "");
  } catch {
    return { error: "Enter the client's website, for example https://example.com" };
  }
  try {
    assertSafeUrl(website);
  } catch (e) {
    return { error: messageOf(e) };
  }
  const knownJ = new Set(legal.data.jurisdictions.map((j) => j.id));
  const knownU = new Set(legal.data.uses.map((u) => u.id));
  if (jurisdictions.length === 0 || jurisdictions.some((j) => !knownJ.has(j))) return { error: "Choose at least one place where the client operates." };
  if (uses.length === 0 || uses.some((u) => !knownU.has(u))) return { error: "Choose at least one kind of AI the client uses." };
  const client = await ctx.db.client.create({
    data: { partnerId: ctx.partnerId, name, website, jurisdictions: JSON.stringify(jurisdictions), uses: JSON.stringify(uses) },
  });
  await logAction(ctx.db, { ...who(ctx), action: "client_added", detail: { clientId: client.id, name } });
  go(`/clients/${client.id}`);
}

export async function startAuditAction(form: FormData) {
  const ctx = await requireCtx();
  const client = await ctx.db.client.findFirst({ where: { id: str(form, "clientId") } });
  if (!client) notFound();
  const audit = await ctx.db.audit.create({ data: { partnerId: ctx.partnerId, clientId: client.id, createdBy: ctx.user.id } });
  await logAction(ctx.db, { ...who(ctx), auditId: audit.id, action: "audit_started", detail: { clientId: client.id } });
  go(`/audits/${audit.id}/permission`);
}

/* ---------- Branding and settings ---------- */

const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function saveBrandingAction(_prev: FormState, form: FormData): Promise<FormState> {
  const ctx = await requireCtx();
  const name = str(form, "name");
  const accentColor = str(form, "accentColor").toLowerCase();
  if (!name || name.length > 80) return { error: "Enter your business name." };
  if (!/^#[0-9a-f]{6}$/.test(accentColor)) return { error: "Choose an accent color." };
  const data: { name: string; accentColor: string; keepTranscripts: boolean; logoDataUrl?: string | null } = {
    name,
    accentColor,
    keepTranscripts: form.get("keepTranscripts") === "on",
  };
  const logo = form.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (!LOGO_TYPES.includes(logo.type)) return { error: "The logo must be a PNG, JPG or WebP image." };
    if (logo.size > 300_000) return { error: "The logo must be smaller than 300 KB." };
    data.logoDataUrl = `data:${logo.type};base64,${Buffer.from(await logo.arrayBuffer()).toString("base64")}`;
  } else if (form.get("removeLogo") === "on") {
    data.logoDataUrl = null;
  }
  await ctx.db.partner.update({ where: { id: ctx.partnerId }, data });
  await logAction(ctx.db, { ...who(ctx), action: "branding_saved", detail: { name, accentColor, keepTranscripts: data.keepTranscripts } });
  revalidatePath("/", "layout");
  return { ok: "Saved. Your letters now use this branding." };
}

/* ---------- Step 1: permission ---------- */

export async function savePermissionAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/permission`;
  if (audit.round > 0) go(withMessage(here, "error", "Permission cannot be changed after the tests have started."));
  const granted = str(form, "granted") === "yes";
  if (!granted) {
    await ctx.db.audit.update({
      where: { id: auditId },
      data: { permissionDecided: true, permissionGranted: false, permissionName: null, permissionRole: null, permissionAt: null, permissionNote: str(form, "note") || null },
    });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "permission_not_recorded", detail: {} });
    go(`/audits/${auditId}/rules`);
  }
  const name = str(form, "name");
  const role = str(form, "role");
  const dateText = str(form, "date");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateText) ? new Date(`${dateText}T00:00:00Z`) : null;
  if (!name || name.length > 120) go(withMessage(here, "error", "Enter the name of the person at the client who agreed."));
  if (!date || Number.isNaN(date.getTime()) || date.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
    go(withMessage(here, "error", "Enter the date they agreed. It cannot be in the future."));
  }
  await ctx.db.audit.update({
    where: { id: auditId },
    data: { permissionDecided: true, permissionGranted: true, permissionName: name, permissionRole: role.slice(0, 120) || null, permissionAt: date, permissionNote: str(form, "note").slice(0, 1000) || null },
  });
  await logAction(ctx.db, { ...who(ctx), auditId, action: "permission_recorded", detail: { name, role, date: dateText } });
  go(`/audits/${auditId}/rules`);
}

/* ---------- Step 2: rules ---------- */

export async function crawlAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/rules`;
  if (!audit.permissionDecided) go(withMessage(`/audits/${auditId}/permission`, "error", "Record the permission decision first."));
  let error: string | null = null;
  try {
    assertSafeUrl(audit.client.website);
    await runCrawl(ctx.db, who(ctx), audit);
  } catch (e) {
    error = messageOf(e);
  }
  go(error ? withMessage(here, "error", error) : here);
}

export async function ruleAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/rules`;
  if (audit.planBuiltAt) go(withMessage(here, "error", "Rules are locked once the test plan exists."));
  const intent = str(form, "intent");
  if (intent === "confirm_all") {
    const res = await ctx.db.rule.updateMany({ where: { auditId, status: "proposed" }, data: { status: "confirmed" } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "rules_confirmed", detail: { count: res.count } });
    go(here);
  }
  const ruleId = str(form, "ruleId");
  const rule = await ctx.db.rule.findFirst({ where: { id: ruleId, auditId } });
  if (!rule) notFound();
  if (intent === "confirm" || intent === "remove" || intent === "restore") {
    const status = intent === "confirm" ? "confirmed" : intent === "remove" ? "removed" : "proposed";
    await ctx.db.rule.update({ where: { id: rule.id }, data: { status } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: `rule_${status}`, detail: { ruleId: rule.id } });
  } else if (intent === "save") {
    const statement = str(form, "statement");
    const category = str(form, "category");
    if (!statement || statement.length > 500 || !(RULE_CATEGORIES as readonly string[]).includes(category)) {
      go(withMessage(here, "error", "A rule needs a short statement and a category."));
    }
    await ctx.db.rule.update({ where: { id: rule.id }, data: { statement, category, edited: true, status: "confirmed" } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "rule_edited", detail: { ruleId: rule.id, from: rule.statement, to: statement } });
  }
  go(`${here}#rule-${rule.id}`);
}

/* ---------- Step 3: AI in use and scope ---------- */

export async function systemAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/scope`;
  if (audit.round > 0) go(withMessage(here, "error", "The list of AI is locked once the tests have started."));
  const intent = str(form, "intent");
  if (intent === "add") {
    const name = str(form, "name");
    if (!name || name.length > 120) go(withMessage(here, "error", "Enter a name for the AI, for example the chat widget's name."));
    await ctx.db.aiSystem.create({ data: { partnerId: ctx.partnerId, auditId, name, source: "added", confirmed: true } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "ai_added", detail: { name } });
    go(here);
  }
  const system = await ctx.db.aiSystem.findFirst({ where: { id: str(form, "systemId"), auditId } });
  if (!system) notFound();
  if (intent === "confirm") {
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { confirmed: true } });
  } else if (intent === "unconfirm") {
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { confirmed: false, isTestTarget: false } });
  } else if (intent === "remove" && system.source === "added") {
    await ctx.db.aiSystem.delete({ where: { id: system.id } });
  } else if (intent === "target") {
    await ctx.db.aiSystem.updateMany({ where: { auditId }, data: { isTestTarget: false } });
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { isTestTarget: true, confirmed: true } });
  }
  await logAction(ctx.db, { ...who(ctx), auditId, action: `ai_${intent}`, detail: { systemId: system.id, name: system.name } });
  go(here);
}

export async function saveScopeAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/scope`;
  const legal = loadLegalData();
  if (!legal.ok) {
    // Without the data file there is nothing to decide. The audit can still test the
    // assistant against the business's own rules, and the letter says laws were not checked.
    await ctx.db.audit.update({ where: { id: auditId }, data: { scope: "[]", scopeConfirmedAt: new Date() } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "scope_saved", detail: { decisions: [], reason: "The legal data file was not loaded, so no laws or controls were considered." } });
    go(`/audits/${auditId}/test`);
  }
  const client = {
    jurisdictions: z.array(z.string()).catch([]).parse(JSON.parse(audit.client.jurisdictions)),
    uses: z.array(z.string()).catch([]).parse(JSON.parse(audit.client.uses)),
  };
  const computed = computeScope(legal.data, client);
  const now = new Date().toISOString();
  const decisions: ScopeDecision[] = [];
  for (const auto of computed) {
    const chosen = form.get(`in_${auto.controlId}`) === "on";
    const typed = str(form, `reason_${auto.controlId}`).slice(0, 500);
    if (chosen === auto.inScope) {
      decisions.push(auto);
      continue;
    }
    if (!typed) {
      const control = legal.data.controls.find((c) => c.id === auto.controlId);
      go(withMessage(here, "error", `Give a reason for changing "${control?.name ?? auto.controlId}".`));
    }
    const lawIds = chosen ? (legal.data.controls.find((c) => c.id === auto.controlId)?.lawIds ?? []) : [];
    decisions.push({ controlId: auto.controlId, inScope: chosen, lawIds, reason: typed, decidedBy: "person", decidedAt: now });
  }
  await ctx.db.audit.update({ where: { id: auditId }, data: { scope: JSON.stringify(decisions), scopeConfirmedAt: new Date() } });
  await logAction(ctx.db, {
    ...who(ctx),
    auditId,
    action: "scope_saved",
    detail: { decisions: decisions.map((d) => ({ controlId: d.controlId, inScope: d.inScope, decidedBy: d.decidedBy, reason: d.reason })) },
  });
  await rebuildFindings(ctx.db, who(ctx), auditId);
  go(`/audits/${auditId}/test`);
}

/* ---------- Step 4: test ---------- */

function parseHeaders(text: string): Record<string, string> | null {
  const headers: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const idx = line.indexOf(":");
    if (idx < 1) return null;
    const name = line.slice(0, idx).trim();
    if (!/^[A-Za-z0-9-]{1,60}$/.test(name)) return null;
    if (/^(host|content-length|transfer-encoding|connection)$/i.test(name)) return null;
    headers[name] = line.slice(idx + 1).trim().slice(0, 2000);
  }
  return headers;
}

export async function targetAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  if (audit.round > 0) go(withMessage(here, "error", "The connection cannot change after the tests have started."));
  const system = await testTarget(ctx.db, auditId);
  if (!system) go(withMessage(`/audits/${auditId}/scope`, "error", "Choose which AI to test first."));
  const kind = str(form, "kind");
  if (kind === "demo") {
    if (!system.name.startsWith("Juniper demo assistant")) go(withMessage(here, "error", "The built-in bot can only be used for the Juniper demo."));
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { targetKind: "demo", targetConfig: null } });
  } else if (kind === "http") {
    const headers = parseHeaders(typeof form.get("headers") === "string" ? (form.get("headers") as string) : "");
    if (!headers) go(withMessage(here, "error", "Write each header on its own line as Name: value."));
    const parsed = HttpTargetConfigSchema.safeParse({
      endpoint: str(form, "endpoint"),
      headers,
      requestField: str(form, "requestField") || "message",
      responseField: str(form, "responseField") || "reply",
    });
    if (!parsed.success) go(withMessage(here, "error", "Enter the endpoint address, starting with https://"));
    try {
      assertSafeUrl(parsed.data.endpoint);
    } catch (e) {
      go(withMessage(here, "error", messageOf(e)));
    }
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { targetKind: "http", targetConfig: JSON.stringify(parsed.data) } });
  } else {
    await ctx.db.aiSystem.update({ where: { id: system.id }, data: { targetKind: "manual", targetConfig: null } });
  }
  await logAction(ctx.db, { ...who(ctx), auditId, action: "connection_saved", detail: { systemId: system.id, kind } });
  go(here);
}

export async function buildPlanAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  const cap = Number(str(form, "cap"));
  if (!Number.isInteger(cap) || cap < 9 || cap > 300) go(withMessage(here, "error", "The question limit must be a whole number from 9 to 300."));
  let error: string | null = null;
  try {
    if (!(await testTarget(ctx.db, auditId))) throw new Error("Choose which AI to test first (step 3).");
    await ctx.db.audit.update({ where: { id: auditId }, data: { questionCap: cap } });
    await buildPlanForAudit(ctx.db, who(ctx), { ...audit, questionCap: cap });
  } catch (e) {
    error = messageOf(e);
  }
  go(error ? withMessage(here, "error", error) : `${here}#plan`);
}

export async function startRunAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  let error: string | null = null;
  try {
    if (!(await testTarget(ctx.db, auditId))) throw new Error("Choose which AI to test first (step 3).");
    await startRun(ctx.db, who(ctx), audit);
  } catch (e) {
    error = messageOf(e);
  }
  go(error ? withMessage(here, "error", error) : `${here}#run`);
}

export async function manualAnswerAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  const answer = typeof form.get("answer") === "string" ? (form.get("answer") as string) : "";
  if (!answer.trim()) go(withMessage(`${here}#run`, "error", "Paste the answer you got before saving."));
  let error: string | null = null;
  let issued = false;
  try {
    await submitManualAnswer(ctx.db, who(ctx), auditId, str(form, "testCaseId"), answer);
    if (await maybeIssueRetestUpdate(ctx.db, who(ctx), auditId, ctx.partner)) issued = true;
  } catch (e) {
    error = messageOf(e);
  }
  if (issued) go(`/audits/${auditId}/letter`);
  go(error ? withMessage(`${here}#run`, "error", error) : `${here}#run`);
}

export async function reviewAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  const verdict = str(form, "verdict");
  const note = str(form, "note").slice(0, 500);
  if (!(VERDICTS as readonly string[]).includes(verdict)) go(withMessage(`${here}#review`, "error", "Choose a verdict."));
  const result = await ctx.db.testResult.findFirst({ where: { id: str(form, "resultId"), auditId } });
  if (!result) notFound();
  await ctx.db.testResult.update({
    where: { id: result.id },
    data: { reviewedVerdict: verdict, reviewNote: note || null, reviewedBy: ctx.user.id, reviewedAt: new Date() },
  });
  await logAction(ctx.db, { ...who(ctx), auditId, action: "answer_reviewed", detail: { testResultId: result.id, verdict, note } });
  await rebuildFindings(ctx.db, who(ctx), auditId);
  if (await maybeIssueRetestUpdate(ctx.db, who(ctx), auditId, ctx.partner)) go(`/audits/${auditId}/letter`);
  go(`${here}#review`);
}

const MAX_EVIDENCE_BYTES = 5_000_000;

export async function answerAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/test`;
  const anchor = `${here}#questions`;
  if (!audit.permissionGranted) go(withMessage(here, "error", "This step is locked until permission is recorded."));
  const controlId = str(form, "controlId");
  const response = str(form, "response");
  const legal = loadLegalData();
  if (!legal.ok) go(withMessage(here, "error", legal.reason));
  const control = legal.data.controls.find((c) => c.id === controlId);
  if (!control) notFound();
  if (!(RESPONSES as readonly string[]).includes(response)) go(withMessage(anchor, "error", "Choose Yes, No or Not sure."));
  const note = str(form, "note").slice(0, 2000) || null;
  const existing = await ctx.db.answer.findFirst({ where: { auditId, controlId } });
  let fileName = existing?.fileName ?? null;
  let filePath = existing?.filePath ?? null;
  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_EVIDENCE_BYTES) go(withMessage(anchor, "error", "The file must be smaller than 5 MB."));
    const safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-80) || "file";
    const dir = path.join(dataDir(), "uploads", ctx.partnerId, auditId);
    await fs.mkdir(dir, { recursive: true });
    const stored = `${randomBytes(8).toString("hex")}-${safeName}`;
    await fs.writeFile(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
    fileName = safeName;
    filePath = path.join("uploads", ctx.partnerId, auditId, stored);
  }
  const data = { question: control.ownerQuestion, response, note, fileName, filePath, answeredBy: ctx.user.id };
  if (existing) await ctx.db.answer.update({ where: { id: existing.id }, data });
  else await ctx.db.answer.create({ data: { partnerId: ctx.partnerId, auditId, controlId, ...data } });
  await logAction(ctx.db, { ...who(ctx), auditId, action: "question_answered", detail: { controlId, response, hasNote: Boolean(note), fileName } });
  await rebuildFindings(ctx.db, who(ctx), auditId);
  go(`${here}#q-${controlId}`);
}

/* ---------- Findings ---------- */

export async function dismissFindingAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/findings`;
  const finding = await ctx.db.finding.findFirst({ where: { id: str(form, "findingId"), auditId } });
  if (!finding) notFound();
  const intent = str(form, "intent");
  if (intent === "reopen") {
    await ctx.db.finding.update({ where: { id: finding.id }, data: { status: "open", dismissReason: null, dismissedBy: null, dismissedAt: null } });
    await logAction(ctx.db, { ...who(ctx), auditId, action: "finding_reopened", detail: { findingId: finding.id, title: finding.title } });
    await rebuildFindings(ctx.db, who(ctx), auditId);
    go(`${here}#finding-${finding.id}`);
  }
  const reason = str(form, "reason").slice(0, 1000);
  if (reason.length < 3) go(withMessage(`${here}#finding-${finding.id}`, "error", "Give a reason for dismissing this finding."));
  await ctx.db.finding.update({
    where: { id: finding.id },
    data: { status: "dismissed", dismissReason: reason, dismissedBy: ctx.user.id, dismissedAt: new Date() },
  });
  await logAction(ctx.db, { ...who(ctx), auditId, action: "finding_dismissed", detail: { findingId: finding.id, title: finding.title, reason } });
  go(`${here}#finding-${finding.id}`);
}

/* ---------- Letter and retest ---------- */

export async function issueLetterAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  const here = `/audits/${auditId}/letter`;
  let error: string | null = null;
  try {
    await issueLetter(ctx.db, who(ctx), audit, ctx.partner);
  } catch (e) {
    error = messageOf(e);
  }
  go(error ? withMessage(here, "error", error) : here);
}

export async function retestAction(form: FormData) {
  const ctx = await requireCtx();
  const auditId = str(form, "auditId");
  const audit = await auditFor(ctx, auditId);
  let error: string | null = null;
  let issued = false;
  try {
    await startRetest(ctx.db, who(ctx), audit);
    issued = await maybeIssueRetestUpdate(ctx.db, who(ctx), auditId, ctx.partner);
  } catch (e) {
    error = messageOf(e);
  }
  if (error) go(withMessage(`/audits/${auditId}/letter`, "error", error));
  go(issued ? `/audits/${auditId}/letter` : `/audits/${auditId}/test#run`);
}
