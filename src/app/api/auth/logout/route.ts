import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, COOKIE } from "@/lib/http";
import { sha256 } from "@/lib/security";
export const POST = handler(async () => {
  const jar = await cookies(), t = jar.get(COOKIE)?.value;
  if (t) await db.delete(s.sessions).where(eq(s.sessions.tokenHash, sha256(t)));
  jar.delete(COOKIE);
});
