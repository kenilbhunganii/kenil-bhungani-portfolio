import { asc } from "drizzle-orm";
import { db } from "@/db";
import { handler, body, log } from "@/lib/http";
import { listItem } from "@/lib/validation";
import { listTable } from "@/lib/lists";
export const GET = handler(async (_r, p) => { const t = listTable(p.kind); return db.select().from(t).orderBy(asc(t.position), asc(t.id)); }, { admin: true });
export const POST = handler(async (req, p) => {
  const [r] = await db.insert(listTable(p.kind)).values(await body(req, listItem));
  await log(`Added ${p.kind} entry`); return { id: r.insertId };
}, { admin: true });
