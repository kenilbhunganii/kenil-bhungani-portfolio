import { notFound } from "next/navigation";
import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { Shell } from "@/components/Shell";
import type { Locale } from "@/lib/i18n";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ locale: Locale; slug: string }>; searchParams: Promise<{ embed?: string }> };
export async function generateMetadata({ params }: P) {
  const { locale, slug } = await params; const p = (await getSite(locale)).projects.find(x => x.slug === slug);
  if (!p) return {};
  return pageMeta(locale, `/projects/${slug}`, p.tr.title, p.tr.tagline, p.cover);
}
export default async function Page({ params, searchParams }: P) {
  const { locale, slug } = await params; const { t, profile, projects } = await getSite(locale);
  const p = projects.find(x => x.slug === slug);
  if (!p) notFound();
  const embed = (await searchParams).embed === "1";
  const link = (url: string | null) => url ? <a className="btn ghost" href={url} target="_blank" rel="noopener noreferrer">{url.replace(/^https?:\/\//, "")} ↗</a> : <span style={{ color: "#6b6b70" }}>{t.notPublished}</span>;
  const content = <>
    <p className="kicker">{p.tr.kind}{p.year ? ` · ${p.year}` : ""}</p>
    <h1>{p.tr.title}</h1><p className="lead">{p.tr.tagline}</p>
    <ul className="tags">{p.technologies.map(x => <li key={x}>{x}</li>)}</ul>
    <img className="cover" src={p.cover} alt="" width={1280} height={800} />
    <div className="rows">
      {([[t.tabOverview, p.tr.overview], [t.tabApproach, p.tr.approach], [t.tabStack, p.tr.stack], [t.tabStatus, p.tr.status]] as const).map(([h, b]) => b && <section className="row" key={h}><h2>{h}</h2><p>{b}</p></section>)}
      <section className="row"><h2>{t.screenshots}</h2>{p.gallery.length ? <div className="shots">{p.gallery.map(id => <img key={id} src={`/media/${id}`} alt={p.tr.shortTitle} loading="lazy" />)}</div> : <div className="slot">{t.notPublished}</div>}</section>
      <section className="row"><h2>{t.diagram}</h2>{p.diagramMediaId ? <img src={`/media/${p.diagramMediaId}`} alt={t.diagram} loading="lazy" /> : <div className="slot">{t.notPublished}</div>}</section>
      <section className="row"><h2>{t.source}</h2><div>{link(p.githubUrl)}</div></section>
      <section className="row"><h2>{t.demo}</h2><div>{link(p.demoUrl)}</div></section>
    </div>
  </>;
  if (embed) return <main className="wrap" style={{ paddingTop: 8 }}>{content}</main>;
  return <Shell locale={locale} path={`/projects/${slug}`} t={t} name={profile.name}>{content}</Shell>;
}
