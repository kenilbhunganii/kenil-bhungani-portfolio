import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { handler, body, rateLimit, clientIp } from "@/lib/http";
import { sendMail } from "@/lib/mail";
import { contact } from "@/lib/validation";
export const POST = handler(async req => {
  const b = await body(req, contact);
  if (b.website) return { ok: true }; // honeypot
  await rateLimit(`contact:${clientIp(req)}`, 6, 3600);
  const [r] = await db.insert(s.contactMessages).values({ name: b.name, email: b.email, message: b.message, locale: b.locale });
  // The message is safely stored either way; "notified" records whether SMTP actually accepted the notification.
  try {
    const via = await sendMail({ to: process.env.CONTACT_TO || "me@kenilbhungani.com", replyTo: b.email, subject: "New portfolio message", heading: `New message from ${b.name}`, body: `${b.email}\n\n${b.message}` });
    if (via === "smtp") await db.update(s.contactMessages).set({ notified: true }).where(eq(s.contactMessages.id, r.insertId));
  } catch (e) { console.error("[contact] notification not sent:", (e as Error).message); }
  return { ok: true };
});
