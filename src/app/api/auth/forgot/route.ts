import { handler, body, rateLimit, clientIp } from "@/lib/http";
import { requestReset } from "@/lib/auth";
import { MailNotConfiguredError } from "@/lib/mail";
import { forgot } from "@/lib/validation";
export const POST = handler(async req => {
  const b = await body(req, forgot);
  await rateLimit(`forgot:${clientIp(req)}:${b.email}`, 4, 3600);
  const mode = process.env.MAIL_TRANSPORT;
  if (mode !== "file" && !(mode === "smtp" && process.env.SMTP_PASSWORD)) throw new MailNotConfiguredError("Email is not configured, so no reset link can be sent. Set the SMTP_* variables.");
  await requestReset(b.email);
});
