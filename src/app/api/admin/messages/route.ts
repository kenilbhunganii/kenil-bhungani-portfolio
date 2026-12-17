import { desc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler } from "@/lib/http";
export const GET = handler(async () => db.select().from(s.contactMessages).orderBy(desc(s.contactMessages.id)).limit(500), { admin: true });
