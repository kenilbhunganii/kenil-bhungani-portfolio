import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { db, schema as s } from "@/db";
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id < 1) return new Response("Not found", { status: 404 });
  const [m] = await db.select().from(s.media).where(eq(s.media.id, id));
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const buf = await readFile(path.join(process.cwd(), "storage", "uploads", path.basename(m.filename)));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
