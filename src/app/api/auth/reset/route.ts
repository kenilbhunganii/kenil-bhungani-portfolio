import { handler, body, rateLimit, clientIp } from "@/lib/http";
import { resetPassword } from "@/lib/auth";
import { reset } from "@/lib/validation";
export const POST = handler(async req => {
  await rateLimit(`reset:${clientIp(req)}`, 10, 900);
  const b = await body(req, reset);
  await resetPassword(b.token, b.password);
});
