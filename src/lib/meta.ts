import type { Metadata } from "next";
import { locales, ogLocale, type Locale } from "./i18n";
export function pageMeta(l: Locale, path: string, title: string, description: string, image = "/og.jpg"): Metadata {
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return { metadataBase: new URL(base), title, description,
    alternates: { canonical: `/${l}${path}`, languages: { ...Object.fromEntries(locales.map(x => [x, `/${x}${path}`])), "x-default": `/en${path}` } },
    openGraph: { title, description, url: `/${l}${path}`, locale: ogLocale[l], type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] } };
}
