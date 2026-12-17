import { isLocale } from "@/lib/i18n";
import { renderHome } from "@/lib/home";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, ctx: { params: Promise<{ locale: string }> }) {
  const { locale } = await ctx.params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  try {
    return new Response(await renderHome(locale), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
  } catch (e) {
    console.error(e);
    return new Response('<!doctype html><meta charset="utf-8"><title>Temporarily unavailable</title><body style="font:16px system-ui;display:grid;place-items:center;min-height:100vh"><p>The site is temporarily unavailable. Please try again shortly.</p>', { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}
