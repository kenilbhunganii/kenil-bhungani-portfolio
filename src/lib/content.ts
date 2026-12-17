import { asc, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { defaultText, defaultSeo } from "./defaults";
import { listProjects } from "./projects";
import type { Locale } from "./i18n";
const icons = ["multi-agent-rag", "sentiment-analysis", "waste-classification", "image-classification", "projexai"];
const nonEmpty = (o: Record<string, string> | undefined) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v.trim()));
export async function getSite(l: Locale) {
  const [[prof], [set], [seoRow], rows, exp, edu, sk] = await Promise.all([
    db.select().from(s.profile).where(eq(s.profile.id, 1)),
    db.select().from(s.siteSettings).where(eq(s.siteSettings.locale, l)),
    db.select().from(s.seoMetadata).where(eq(s.seoMetadata.locale, l)),
    listProjects(true),
    db.select().from(s.experience).where(eq(s.experience.published, true)).orderBy(asc(s.experience.position)),
    db.select().from(s.education).where(eq(s.education.published, true)).orderBy(asc(s.education.position)),
    db.select().from(s.skills).where(eq(s.skills.published, true)).orderBy(asc(s.skills.position)),
  ]);
  if (!prof) throw new Error("No profile found. Run: npm run db:migrate && npm run db:seed");
  const p = { ...prof.i18n.en, ...nonEmpty(prof.i18n[l]) };
  const t: Record<string, string> = { ...defaultText(l), ...nonEmpty(set?.content), ...(p.role ? { role: p.role } : {}) };
  const loc = (r: { period: string; i18n: Record<string, Record<string, string>> }) => ({ period: r.period, title: "", description: "", ...r.i18n.en, ...nonEmpty(r.i18n[l]) });
  return {
    t, bio: p.bio ?? "",
    profile: { name: prof.name, email: prof.email, github: prof.github, linkedin: prof.linkedin },
    avatar: prof.avatarMediaId ? `/media/${prof.avatarMediaId}` : "/avatar.webp",
    seo: seoRow ?? { ...defaultSeo[l], ogImageMediaId: null },
    experience: exp.map(loc), education: edu.map(loc), skills: sk.map(loc),
    projects: rows.map(r => ({ ...r, tr: { ...r.translations.en, ...(r.translations[l] ?? {}) },
      cover: r.coverMediaId ? `/media/${r.coverMediaId}` : `/art/thumb/${icons.includes(r.slug) ? r.slug : "default"}.jpg`,
      icon: r.coverMediaId ? `/media/${r.coverMediaId}` : `/art/obj/${icons.includes(r.slug) ? r.slug : "default"}.svg` })),
  };
}
export type Site = Awaited<ReturnType<typeof getSite>>;
