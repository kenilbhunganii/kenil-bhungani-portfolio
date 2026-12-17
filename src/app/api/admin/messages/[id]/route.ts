import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema as s } from "@/db";
import { handler, body, log } from "@/lib/http";
export const PATCH = handler(async (req, p) => {
  const { read } = await body(req, z.object({ read: z.boolean() }));
  await db.update(s.contactMessages).set({ readAt: read ? new Date() : null }).where(eq(s.contactMessages.id, Number(p.id) || 0));
}, { admin: true });
export const DELETE = handler(async (_req, p) => {
  await db.delete(s.contactMessages).where(eq(s.contactMessages.id, Number(p.id) || 0)); await log("Deleted a contact message");
}, { admin: true });
