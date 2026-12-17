import { readFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import { getSite, type Site } from "./content";
import { locales, localeShort, localeNames, ogLocale, type Locale } from "./i18n";
import { escapeHtml as e, jsonForHtml } from "./security";

const scripts = Array.from({ length: 16 }, (_, i) => `s${String(i).padStart(2, "0")}.${i > 13 ? "mjs" : "js"}`);
const COPY = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.6"/><path d="M10.5 3.5V3a.5.5 0 0 0-.5-.5H3.5a1 1 0 0 0-1 1V10a.5.5 0 0 0 .5.5h.5"/></svg><svg class="ic ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
const OUT = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>';
const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function payload(site: Site, l: Locale) {
  const { t, projects, profile } = site;
  const cover = (p: Site["projects"][number]) => p.cover;
  const obj = (p: Site["projects"][number]) => p.icon;
  const href = (slug: string) => `/${l}/projects/${slug}`;
  const rows: [string, string, string][] = [[t.email, profile.email, profile.email]];
  if (profile.github) rows.push(["GitHub", short(profile.github), profile.github]);
  if (profile.linkedin) rows.push(["LinkedIn", short(profile.linkedin), profile.linkedin]);
  // The engine inserts several of these strings with innerHTML, so everything text-like is escaped here.
  return {
    locale: l, t: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, e(v)])), name: e(profile.name), place: e(t.place), count: projects.length,
    strap: `  ${profile.name.toUpperCase()}  ·  AI ENGINEER & PRODUCT BUILDER  ·`,
    tabs: [t.tabOverview, t.tabApproach, t.tabStack, t.tabStatus].map(e),
    labels: { Outcome: t.labelOutcome, Role: t.labelRole, Type: t.labelType, Timeline: t.labelTimeline, Scope: t.labelScope },
    alias: projects.map(p => p.slug),
    contactRows: rows.map(r => r.map(e)),
    site: "",
    items: projects.map(p => ({ c: p.slug, t: e(p.tr.title), s: e(p.tr.tagline), d: e(p.year), k: e(p.tr.kind), r: "4/5", o: "", img: cover(p), href: href(p.slug) })),
    folders: [["me", e(profile.name), e(t.role), e(t.contact), null, ["#e7e5e0", "#a8a29e"]],
      ...projects.map(p => [p.slug, e(p.tr.shortTitle), e(p.tr.kind), e(p.technologies.slice(0, 3).join(" · ")), cover(p), [p.color1, p.color2], obj(p)])],
    mobile: projects.map(p => [p.slug, p.color1, p.color2, obj(p), 0.6, 1]),
    outcomes: {},
    dock: projects.map(p => [p.slug, e(p.tr.shortTitle), cover(p)]),
    workno: Object.fromEntries(projects.map((p, i) => [p.slug, i + 1])),
    posters: Object.fromEntries(projects.map(p => [p.slug, cover(p)])),
    services: projects.map(p => ({ id: p.slug, name: e(p.tr.shortTitle), ko: "", url: `${href(p.slug)}?embed=1`, site: href(p.slug), line: e(p.tr.tagline), role: e(p.tr.kind), year: e(p.year) })),
    works: Object.fromEntries(projects.map(p => [p.slug, { role: e(p.tr.kind), timeline: e(p.year), scope: e(p.technologies.join(" · ")), big: e(p.tr.tagline), tabs: [p.tr.overview, p.tr.approach, p.tr.stack, p.tr.status].map(e) }])),
  };
}
let tpl: string | undefined;
export async function renderHome(l: Locale) {
  const site = await getSite(l);
  const { t, profile, seo } = site;
  if (!tpl || process.env.NODE_ENV !== "production") tpl = await readFile(path.join(process.cwd(), "src/engine/body.html"), "utf8");
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const qr = (await QRCode.toString(`${base}/${l}`, { type: "svg", margin: 0 })).replace("<svg", `<svg class="qr" role="img" aria-label="QR"`);
  const rows = [
    `<button class="crow" type="button" data-copy="${e(profile.email)}" aria-label="${e(t.copy)}"><span class="k">${e(t.email)}</span><span class="v">${e(profile.email)}</span>${COPY}</button>`,
    profile.github ? `<a class="crow" href="${e(profile.github)}" target="_blank" rel="noopener"><span class="k">GitHub</span><span class="v">${e(short(profile.github).replace("github.com/", "@"))}</span>${OUT}</a>` : "",
    profile.linkedin ? `<a class="crow" href="${e(profile.linkedin)}" target="_blank" rel="noopener"><span class="k">LinkedIn</span><span class="v">${e(profile.name)}</span>${OUT}</a>` : "",
    `<a class="crow" href="/${l}/contact"><span class="k">${e(t.website)}</span><span class="v">kenilbhungani.com</span>${OUT}</a>`,
  ].join("");
  const P = payload(site, l);
  const vars: Record<string, string> = {
    ...t, locale: l, name: profile.name, avatar: site.avatar, github: profile.github || `/${l}/contact`, email_addr: profile.email, count: String(site.projects.length),
    contactRows: rows, qr,
    webList: site.projects.map(p => `<li><a href="/${l}/projects/${p.slug}">${e(p.tr.shortTitle)} ↗</a><span>${e(p.tr.tagline)}</span></li>`).join(""),
    mobileList: site.projects.map(p => `<li><a href="/${l}/projects/${p.slug}"><img src="${e(p.cover)}" alt="" width="640" height="400" loading="lazy"><span class="ms-b"><em>${e(p.tr.kind)}</em><b>${e(p.tr.shortTitle)}</b><span>${e(p.technologies.slice(0, 3).join(" · "))}</span></span></a></li>`).join(""),
    langs: locales.map(x => `<a href="/${x}" hreflang="${x}" lang="${x}" title="${localeNames[x]}"${x === l ? ' aria-current="true"' : ""}>${localeShort[x]}</a>`).join(""),
  };
  const body = tpl.replace(/\{\{\{(\w+)\}\}\}|\{\{(\w+)\}\}/g, (_m, raw: string, safe: string) => raw ? vars[raw] ?? "" : e(vars[safe] ?? ""));
  const ld = { "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: t.role, email: `mailto:${profile.email}`, url: `${base}/${l}`, image: `${base}${site.avatar}`, address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" }, sameAs: [profile.github, profile.linkedin].filter(Boolean) };
  const og = `${base}${seo.ogImageMediaId ? `/media/${seo.ogImageMediaId}` : "/og.jpg"}`;
  return `<!doctype html><html lang="${l}" data-hv="0"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(seo.title)}</title><meta name="description" content="${e(seo.description)}"><meta name="author" content="${e(profile.name)}"><meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${base}/${l}">${locales.map(x => `<link rel="alternate" hreflang="${x}" href="${base}/${x}">`).join("")}<link rel="alternate" hreflang="x-default" href="${base}/en">
<meta property="og:type" content="profile"><meta property="og:site_name" content="${e(profile.name)}"><meta property="og:title" content="${e(seo.title)}"><meta property="og:description" content="${e(seo.description)}"><meta property="og:url" content="${base}/${l}"><meta property="og:locale" content="${ogLocale[l]}"><meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(seo.title)}"><meta name="twitter:description" content="${e(seo.description)}"><meta name="twitter:image" content="${og}">
<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/vendor/fonts/fonts.css"><link rel="stylesheet" href="/engine/engine.css"><link rel="stylesheet" href="/engine/kenil.css">
<script type="application/ld+json">${jsonForHtml(ld)}</script>
<script type="application/json" id="__p">${jsonForHtml(P)}</script>
<script src="/engine/boot.js"></script></head><body>
${body}
<script src="/vendor/gsap/gsap.min.js"></script><script src="/vendor/gsap/Observer.min.js"></script><script src="/vendor/gsap/Flip.min.js"></script>
${scripts.map(s => `<script ${s.endsWith(".mjs") ? 'type="module" ' : ""}src="/engine/${s}"></script>`).join("\n")}
</body></html>`;
}
