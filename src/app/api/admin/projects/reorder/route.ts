import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, body, log } from "@/lib/http";
import { reorder } from "@/lib/validation";
export const POST = handler(async req => {
  const { ids } = await body(req, reorder);
  await db.transaction(async tx => { for (const [i, id] of ids.entries()) await tx.update(s.projects).set({ position: i }).where(eq(s.projects.id, id)); });
  await log("Reordered projects");
}, { admin: true });
