import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, body, log, currentUser, startSession, rateLimit, HttpError } from "@/lib/http";
import { hashPassword, verifyPassword } from "@/lib/security";
import { changePassword } from "@/lib/validation";
export const POST = handler(async req => {
  const me = (await currentUser())!;
  await rateLimit(`password:${me.id}`, 8, 900);
  const b = await body(req, changePassword);
  const [u] = await db.select().from(s.adminUsers).where(eq(s.adminUsers.id, me.id));
  if (!(await verifyPassword(u.passwordHash, b.current))) throw new HttpError(400, "Your current password is incorrect.");
  await db.update(s.adminUsers).set({ passwordHash: await hashPassword(b.password) }).where(eq(s.adminUsers.id, me.id));
  await db.delete(s.sessions).where(eq(s.sessions.userId, me.id));
  await startSession(me.id);
  await log("Changed password");
}, { admin: true });
