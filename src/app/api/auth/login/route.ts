import { handler, body, rateLimit, clientIp } from "@/lib/http";
import { beginLogin } from "@/lib/auth";
import { login } from "@/lib/validation";
export const POST = handler(async req => {
  const b = await body(req, login);
  await rateLimit(`login:${clientIp(req)}:${b.email}`, 8, 900);
  return beginLogin(b.email, b.password);
});
