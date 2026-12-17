import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { Shell } from "@/components/Shell";
import type { Locale } from "@/lib/i18n";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P) {
  const { locale } = await params; const { t, profile } = await getSite(locale);
  return pageMeta(locale, "/projects", `${t.navProjects} — ${profile.name}`, t.projectsIntro);
}
export default async function Page({ params }: P) {
  const { locale } = await params; const { t, profile, projects } = await getSite(locale);
  return <Shell locale={locale} path="/projects" t={t} name={profile.name}>
    <h1>{t.selectedWork}</h1><p className="lead">{t.projectsIntro}</p>
    <div className="grid">{projects.map(p => <a className="card" key={p.id} href={`/${locale}/projects/${p.slug}`}>
      <img src={p.cover} alt="" loading="lazy" width={640} height={400} /><div><span>{p.tr.kind}</span><b>{p.tr.title}</b></div>
    </a>)}</div>
  </Shell>;
}
