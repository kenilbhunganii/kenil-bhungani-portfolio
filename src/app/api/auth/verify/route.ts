import { handler, body } from "@/lib/http";
import { verifyEmail } from "@/lib/auth";
import { token } from "@/lib/validation";
export const POST = handler(async req => { await verifyEmail((await body(req, token)).token); });
