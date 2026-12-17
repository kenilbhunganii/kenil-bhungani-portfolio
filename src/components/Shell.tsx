import { locales, localeShort, type Locale } from "@/lib/i18n";
export function Shell({ locale, path, t, name, children }: { locale: Locale; path: string; t: Record<string, string>; name: string; children: React.ReactNode }) {
  return <>
    <header className="wrap top">
      <a className="brand" href={`/${locale}`}>{name}</a>
      <nav aria-label={t.language}>
        <a href={`/${locale}`}>{t.navHome}</a><a href={`/${locale}/projects`}>{t.navProjects}</a><a href={`/${locale}/contact`}>{t.contact}</a>
        {locales.map(x => <a key={x} href={`/${x}${path}`} hrefLang={x} lang={x} aria-current={x === locale || undefined}>{localeShort[x]}</a>)}
      </nav>
    </header>
    <main className="wrap">{children}</main>
    <footer className="wrap foot">© 2026 {name}</footer>
  </>;
}
