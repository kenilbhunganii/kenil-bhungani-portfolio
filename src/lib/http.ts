import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { and, eq, gt, sql } from "drizzle-orm";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { db, schema as s } from "@/db";
import { newToken, sha256 } from "./security";
import { MailNotConfiguredError } from "./mail";

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export const COOKIE = "kb_admin";
const HOURS = 12;
const secure = () => (process.env.APP_URL ?? "").startsWith("https://");

export async function startSession(userId: number) {
  const token = newToken();
  await db.insert(s.sessions).values({ userId, tokenHash: sha256(token), expiresAt: new Date(Date.now() + HOURS * 3600e3) });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: secure(), sameSite: "strict", path: "/", maxAge: HOURS * 3600 });
}
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db.select({ id: s.adminUsers.id, email: s.adminUsers.email }).from(s.sessions)
    .innerJoin(s.adminUsers, eq(s.sessions.userId, s.adminUsers.id))
    .where(and(eq(s.sessions.tokenHash, sha256(token)), gt(s.sessions.expiresAt, new Date()))).limit(1);
  return row ?? null;
}
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const expected = new URL(process.env.APP_URL || req.url).origin;
  if (origin !== expected) throw new HttpError(403, `Request origin not allowed. APP_URL is ${expected}; open the site at that address.`);
}
export function clientIp(req: Request) {
  return process.env.TRUST_PROXY === "true" ? (req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown") : "local";
}
export async function rateLimit(bucket: string, max: number, windowSec: number) {
  const reset = new Date(Date.now() + windowSec * 1000), now = new Date();
  const key = sha256(bucket);
  await db.insert(s.rateLimits).values({ bucket: key, hits: 1, resetAt: reset }).onDuplicateKeyUpdate({ set: {
    hits: sql`IF(${s.rateLimits.resetAt} <= ${now}, 1, ${s.rateLimits.hits} + 1)`,
    resetAt: sql`IF(${s.rateLimits.resetAt} <= ${now}, ${reset}, ${s.rateLimits.resetAt})` } });
  const [r] = await db.select().from(s.rateLimits).where(eq(s.rateLimits.bucket, key));
  if (r && r.hits > max) throw new HttpError(429, "Too many attempts. Please wait a while and try again.");
}
export async function body<S extends ZodTypeAny>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new HttpError(400, "Invalid JSON."); }
  return schema.parse(raw);
}
type Ctx = { params: Promise<Record<string, string>> };
export function handler(fn: (req: Request, params: Record<string, string>) => Promise<unknown>, opts: { admin?: boolean } = {}) {
  return async (req: Request, ctx: Ctx) => {
    try {
      if (req.method !== "GET") assertSameOrigin(req);
      if (opts.admin && !(await currentUser())) throw new HttpError(401, "Please sign in.");
      const out = await fn(req, await ctx.params);
      return NextResponse.json(out ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof ZodError) return NextResponse.json({ error: e.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; ") }, { status: 400 });
      if (e instanceof MailNotConfiguredError) return NextResponse.json({ error: e.message }, { status: 503 });
      if ((e as { cause?: { code?: string } }).cause?.code === "ER_DUP_ENTRY" || (e as { code?: string }).code === "ER_DUP_ENTRY") return NextResponse.json({ error: "That slug is already in use." }, { status: 409 });
      console.error(e);
      return NextResponse.json({ error: "Server error." }, { status: 500 });
    }
  };
}
export const log = (action: string) => db.insert(s.activity).values({ action });
