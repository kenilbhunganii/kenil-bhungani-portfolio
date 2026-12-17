import { desc } from "drizzle-orm";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { db, schema as s } from "@/db";
import { handler, log, HttpError } from "@/lib/http";
export const GET = handler(async () => db.select().from(s.media).orderBy(desc(s.media.id)), { admin: true });
export const POST = handler(async req => {
  if (Number(req.headers.get("content-length") || 0) > 13e6) throw new HttpError(413, "Images must be under 12 MB.");
  const f = (await req.formData()).get("file");
  if (!(f instanceof File) || f.size > 12e6) throw new HttpError(400, "Choose an image under 12 MB.");
  const dir = path.join(process.cwd(), "storage", "uploads");
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}.webp`;
  let info;
  try {
    // Re-encoding strips EXIF (including GPS) and rejects anything that is not really an image.
    const img = sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 50e6 });
    if (!["jpeg", "png", "webp", "gif", "avif", "heif"].includes((await img.metadata()).format ?? "")) throw new Error();
    info = await img.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(dir, filename));
  } catch { throw new HttpError(400, "That file is not a supported image (JPG, PNG, WebP, GIF)."); }
  const [r] = await db.insert(s.media).values({ filename, width: info.width, height: info.height, sizeBytes: info.size });
  await log("Uploaded an image");
  return { id: r.insertId };
}, { admin: true });
