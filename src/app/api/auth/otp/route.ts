import { handler, body, rateLimit, clientIp, startSession, log } from "@/lib/http";
import { finishLogin } from "@/lib/auth";
import { otp } from "@/lib/validation";
export const POST = handler(async req => {
  await rateLimit(`otp:${clientIp(req)}`, 20, 900);
  const b = await body(req, otp);
  await startSession(await finishLogin(b.challenge, b.code));
  await log("Signed in");
});
