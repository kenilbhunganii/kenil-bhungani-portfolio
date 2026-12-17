import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, body, log } from "@/lib/http";
import { profile } from "@/lib/validation";
export const GET = handler(async () => (await db.select().from(s.profile).where(eq(s.profile.id, 1)))[0], { admin: true });
export const PUT = handler(async req => {
  await db.update(s.profile).set(await body(req, profile)).where(eq(s.profile.id, 1)); await log("Updated profile");
}, { admin: true });
