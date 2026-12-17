import { count, desc, isNull } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler } from "@/lib/http";
export const GET = handler(async () => {
  const [[p], [m], [u], recent] = await Promise.all([
    db.select({ n: count() }).from(s.projects), db.select({ n: count() }).from(s.contactMessages),
    db.select({ n: count() }).from(s.contactMessages).where(isNull(s.contactMessages.readAt)),
    db.select().from(s.activity).orderBy(desc(s.activity.id)).limit(12)]);
  return { projects: p.n, messages: m.n, unread: u.n, recent, mail: process.env.MAIL_TRANSPORT || "not configured" };
}, { admin: true });
