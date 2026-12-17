import type { MetadataRoute } from "next";
import { listProjects } from "@/lib/projects";
import { locales } from "@/lib/i18n";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const paths = ["", "/projects", "/contact", ...(await listProjects(true)).map(p => `/projects/${p.slug}`)];
  return paths.flatMap(p => locales.map(l => ({ url: `${base}/${l}${p}`, alternates: { languages: Object.fromEntries(locales.map(x => [x, `${base}/${x}${p}`])) } })));
}
