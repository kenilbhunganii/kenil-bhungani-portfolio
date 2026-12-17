import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { Shell } from "@/components/Shell";
import { ContactForm } from "@/components/ContactForm";
import type { Locale } from "@/lib/i18n";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params; const { t, profile } = await getSite(locale);
  return pageMeta(locale, "/contact", `${t.contact} — ${profile.name}`, t.contactIntro);
}
export default async function Page({ params }: P) {
  const { locale } = await params; const { t, profile, bio, experience, education, skills } = await getSite(locale);
  const section = (title: string, rows: { period: string; title: string; description: string }[]) => rows.length > 0 && <>
    <h2>{title}</h2><div className="rows">{rows.map((r, i) => <section className="row" key={i}><span style={{ color: "#6b6b70", fontSize: 14 }}>{r.period || r.title}</span><div>{r.period && <b>{r.title}</b>}<p>{r.description}</p></div></section>)}</div></>;
  return <Shell locale={locale} path="/contact" t={t} name={profile.name}>
    <h1>{t.endLead1} {t.endLead2}</h1><p className="lead">{t.contactIntro}</p>
    <ContactForm locale={locale} t={t} />
    <p><a href={`mailto:${profile.email}`}>{profile.email}</a>{profile.github && <> · <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a></>}{profile.linkedin && <> · <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></>}</p>
    <h1 style={{ fontSize: 34, marginTop: 72 }}>{t.about}</h1><p className="lead" style={{ marginBottom: 48 }}>{bio}</p>
    {section(t.education, education)}{section(t.experience, experience)}{section(t.skills, skills)}
  </Shell>;
}
