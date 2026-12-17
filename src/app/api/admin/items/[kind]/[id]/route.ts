import { eq } from "drizzle-orm";
import { db } from "@/db";
import { handler, body, log } from "@/lib/http";
import { listItem } from "@/lib/validation";
import { listTable } from "@/lib/lists";
export const PUT = handler(async (req, p) => {
  const t = listTable(p.kind);
  await db.update(t).set(await body(req, listItem)).where(eq(t.id, Number(p.id) || 0)); await log(`Updated ${p.kind} entry`);
}, { admin: true });
export const DELETE = handler(async (_req, p) => {
  const t = listTable(p.kind);
  await db.delete(t).where(eq(t.id, Number(p.id) || 0)); await log(`Deleted ${p.kind} entry`);
}, { admin: true });
