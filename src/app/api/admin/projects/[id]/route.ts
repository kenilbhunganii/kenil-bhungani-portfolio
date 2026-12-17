import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, body, log, HttpError } from "@/lib/http";
import { saveProject } from "@/lib/projects";
import { project } from "@/lib/validation";
const num = (v: string) => { const n = Number(v); if (!Number.isSafeInteger(n) || n < 1) throw new HttpError(400, "Invalid id."); return n; };
export const PUT = handler(async (req, p) => {
  const b = await body(req, project); await saveProject(b, num(p.id)); await log(`Updated project "${b.slug}"`);
}, { admin: true });
export const DELETE = handler(async (_req, p) => {
  await db.delete(s.projects).where(eq(s.projects.id, num(p.id))); await log(`Deleted project #${p.id}`);
}, { admin: true });
