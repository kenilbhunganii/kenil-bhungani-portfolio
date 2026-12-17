import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}/sitemap.xml` };
}
