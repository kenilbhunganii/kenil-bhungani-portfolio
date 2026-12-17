"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { locales, localeNames, type Locale } from "@/lib/i18n";
type Tr = Record<string, string>;
type I18n = Partial<Record<Locale, Tr>>;
type Project = { id?: number; slug: string; published: boolean; technologies: string[]; year: string; githubUrl: string | null; demoUrl: string | null; color1: string; color2: string; coverMediaId: number | null; diagramMediaId: number | null; gallery: number[]; translations: Record<Locale, Tr> };
type Item = { id?: number; position: number; published: boolean; period: string; i18n: I18n };
type Profile = { name: string; email: string; github: string | null; linkedin: string | null; avatarMediaId: number | null; i18n: I18n };
type Props = { email: string; textKeys: string[]; defaults: Record<string, Tr> };
const tabs = ["Overview", "Projects", "Profile", "Experience", "Education", "Skills", "Site text & SEO", "Messages", "Account"] as const;
type Notify = (msg: string, err?: boolean) => void;
const col = { display: "grid", gap: 14 } as const;
const rowS = { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } as const;
const box = { border: "1px solid var(--line)", borderRadius: 16, padding: 16, display: "grid", gap: 12 } as const;

function LangTabs({ value, onChange }: { value: Locale; onChange: (l: Locale) => void }) {
  return <div style={rowS} role="group" aria-label="Language">{locales.map(l => <button type="button" key={l} className={`btn${l === value ? "" : " ghost"}`} aria-pressed={l === value} onClick={() => onChange(l)}>{localeNames[l]}</button>)}</div>;
}
function ImageField({ label, value, onChange, notify }: { label: string; value: number | null; onChange: (id: number | null) => void; notify: Notify }) {
  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/admin/media", { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { onChange(j.id); notify("Image uploaded. Remember to save."); } else notify(j.error || "Upload failed.", true);
  }
  return <label className="f">{label}
    {value && <span style={rowS}><img src={`/media/${value}`} alt="" style={{ width: 140, borderRadius: 10 }} /><button type="button" className="btn danger" onClick={() => onChange(null)}>Remove</button></span>}
    <input type="file" accept="image/*" onChange={upload} /></label>;
}
function Overview({ go }: { go: (t: (typeof tabs)[number]) => void }) {
  const [d, setD] = useState<{ projects: number; messages: number; unread: number; mail: string; recent: { id: number; action: string; createdAt: string }[] }>();
  useEffect(() => { api<NonNullable<typeof d>>("admin/overview").then(setD); }, []);
  if (!d) return <p>Loading…</p>;
  return <div style={col}>
    <div className="grid" style={{ margin: 0, gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
      {([["Projects", d.projects], ["Messages", d.messages], ["Unread", d.unread], ["Email mode", d.mail]] as const).map(([k, v]) => <div key={k} style={box}><span style={{ color: "var(--muted)", fontSize: 13 }}>{k}</span><b style={{ fontSize: 28 }}>{v}</b></div>)}
    </div>
    <div style={rowS}><button className="btn" onClick={() => go("Projects")}>Manage projects</button><button className="btn ghost" onClick={() => go("Profile")}>Edit profile</button><button className="btn ghost" onClick={() => go("Messages")}>Read messages</button><a className="btn ghost" href="/en" target="_blank">View site ↗</a></div>
    <h2 style={{ marginTop: 16 }}>Recent activity</h2>
    {d.recent.length ? d.recent.map(a => <div key={a.id} style={{ fontSize: 14 }}>{new Date(a.createdAt).toLocaleString()} — {a.action}</div>) : <p>No activity yet.</p>}
  </div>;
}
const emptyTr = (): Tr => ({ title: "", shortTitle: "", kind: "", tagline: "", overview: "", approach: "", stack: "", status: "" });
const trFields: [string, string, boolean][] = [["title", "Title", false], ["shortTitle", "Short title (folders, MacBook)", false], ["kind", "Type", false], ["tagline", "Tagline", true], ["overview", "Overview", true], ["approach", "Approach", true], ["stack", "Stack", true], ["status", "Status", true]];
function Projects({ notify }: { notify: Notify }) {
  const [list, setList] = useState<Project[]>([]), [edit, setEdit] = useState<Project | null>(null), [lang, setLang] = useState<Locale>("en"), [tech, setTech] = useState("");
  const load = useCallback(() => api<Project[]>("admin/projects").then(setList).catch(e => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  const open = (p: Project) => { setEdit(structuredClone(p)); setTech(p.technologies.join(", ")); setLang("en"); };
  async function move(i: number, d: number) {
    const ids = list.map(p => p.id!); [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    await api("admin/projects/reorder", "POST", { ids }); load();
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!edit) return;
    const tr = Object.fromEntries(locales.map(l => [l, Object.fromEntries(trFields.map(([k]) => [k, edit.translations[l]?.[k] ?? ""]))]));
    const missing = locales.find(l => !tr[l].title.trim() || !tr[l].shortTitle.trim());
    if (missing) { setLang(missing); return notify(`Add a title and short title in ${localeNames[missing]} (you can copy the English for now).`, true); }
    const body = { slug: edit.slug, published: edit.published, technologies: tech.split(",").map(x => x.trim()).filter(Boolean), year: edit.year, githubUrl: edit.githubUrl || "", demoUrl: edit.demoUrl || "", color1: edit.color1, color2: edit.color2, coverMediaId: edit.coverMediaId, diagramMediaId: edit.diagramMediaId, gallery: edit.gallery, translations: tr };
    try { await api(edit.id ? `admin/projects/${edit.id}` : "admin/projects", edit.id ? "PUT" : "POST", body); notify("Project saved."); setEdit(null); load(); } catch (x) { notify((x as Error).message, true); }
  }
  async function del(p: Project) {
    if (!confirm(`Delete "${p.translations.en?.title ?? p.slug}"? This cannot be undone.`)) return;
    await api(`admin/projects/${p.id}`, "DELETE"); notify("Project deleted."); load();
  }
  if (!edit) return <div style={col}>
    <div><button className="btn" onClick={() => open({ slug: "", published: false, technologies: [], year: "", githubUrl: null, demoUrl: null, color1: "#dddbd6", color2: "#3f3f46", coverMediaId: null, diagramMediaId: null, gallery: [], translations: { en: emptyTr(), fr: emptyTr(), gu: emptyTr(), hi: emptyTr() } })}>New project</button></div>
    {list.map((p, i) => <div key={p.id} style={{ ...box, gridTemplateColumns: "1fr auto", alignItems: "center" }}>
      <div><b>{p.translations.en?.title}</b><div style={{ fontSize: 13, color: "var(--muted)" }}>/{p.slug} · {p.published ? "Published" : "Draft"}</div></div>
      <div style={rowS}><button className="btn ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button><button className="btn ghost" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>↓</button><button className="btn ghost" onClick={() => open(p)}>Edit</button><button className="btn danger" onClick={() => del(p)}>Delete</button></div>
    </div>)}
  </div>;
  const set = (patch: Partial<Project>) => setEdit({ ...edit, ...patch });
  return <form style={{ ...col, maxWidth: 720 }} onSubmit={save}>
    <label className="f">Slug (used in the URL)<input type="text" value={edit.slug} onChange={e => set({ slug: e.target.value })} required placeholder="my-project" /></label>
    <label style={rowS}><input type="checkbox" checked={edit.published} onChange={e => set({ published: e.target.checked })} /> Published (visible on the website)</label>
    <label className="f">Technologies (comma separated)<input type="text" value={tech} onChange={e => setTech(e.target.value)} /></label>
    <label className="f">Year or period (optional)<input type="text" value={edit.year} onChange={e => set({ year: e.target.value })} /></label>
    <label className="f">GitHub URL (leave empty to show “Not published yet”)<input type="url" value={edit.githubUrl ?? ""} onChange={e => set({ githubUrl: e.target.value })} /></label>
    <label className="f">Demo URL (leave empty to show “Not published yet”)<input type="url" value={edit.demoUrl ?? ""} onChange={e => set({ demoUrl: e.target.value })} /></label>
    <div style={rowS}><label style={rowS}>Folder colour 1 <input type="color" value={edit.color1} onChange={e => set({ color1: e.target.value })} /></label><label style={rowS}>Folder colour 2 <input type="color" value={edit.color2} onChange={e => set({ color2: e.target.value })} /></label></div>
    <ImageField label="Cover image (folder, MacBook preview, project page)" value={edit.coverMediaId} onChange={id => set({ coverMediaId: id })} notify={notify} />
    <ImageField label="Architecture diagram" value={edit.diagramMediaId} onChange={id => set({ diagramMediaId: id })} notify={notify} />
    <div style={box}><b>Screenshots</b>
      {edit.gallery.map(id => <span key={id} style={rowS}><img src={`/media/${id}`} alt="" style={{ width: 140, borderRadius: 10 }} /><button type="button" className="btn danger" onClick={() => set({ gallery: edit.gallery.filter(x => x !== id) })}>Remove</button></span>)}
      <ImageField label="Add a screenshot" value={null} onChange={id => id && set({ gallery: [...edit.gallery, id] })} notify={notify} /></div>
    <LangTabs value={lang} onChange={setLang} />
    <div style={box}>{trFields.map(([k, label, long]) => { const props = { value: edit.translations[lang]?.[k] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ translations: { ...edit.translations, [lang]: { ...edit.translations[lang], [k]: e.target.value } } }) };
      return <label className="f" key={k}>{label}{long ? <textarea {...props} style={{ minHeight: 84 }} /> : <input type="text" {...props} />}</label>; })}</div>
    <div style={rowS}><button className="btn">Save project</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
  </form>;
}
function ProfileForm({ notify }: { notify: Notify }) {
  const [p, setP] = useState<Profile>(), [lang, setLang] = useState<Locale>("en");
  useEffect(() => { api<Profile>("admin/profile").then(setP); }, []);
  if (!p) return <p>Loading…</p>;
  const tr = (k: string, v: string) => setP({ ...p, i18n: { ...p.i18n, [lang]: { ...p.i18n[lang], [k]: v } } });
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { await api("admin/profile", "PUT", { name: p!.name, email: p!.email, github: p!.github || "", linkedin: p!.linkedin || "", avatarMediaId: p!.avatarMediaId, i18n: p!.i18n }); notify("Profile saved."); } catch (x) { notify((x as Error).message, true); }
  }
  return <form style={{ ...col, maxWidth: 720 }} onSubmit={save}>
    <label className="f">Name<input type="text" value={p.name} onChange={e => setP({ ...p, name: e.target.value })} required /></label>
    <label className="f">Public contact email<input type="email" value={p.email} onChange={e => setP({ ...p, email: e.target.value })} required /></label>
    <label className="f">GitHub URL<input type="url" value={p.github ?? ""} onChange={e => setP({ ...p, github: e.target.value })} /></label>
    <label className="f">LinkedIn URL (hidden on the site while empty)<input type="url" value={p.linkedin ?? ""} onChange={e => setP({ ...p, linkedin: e.target.value })} placeholder="https://www.linkedin.com/in/…" /></label>
    <ImageField label="Avatar (square works best; empty = the included avatar)" value={p.avatarMediaId} onChange={id => setP({ ...p, avatarMediaId: id })} notify={notify} />
    <LangTabs value={lang} onChange={setLang} />
    <label className="f">Professional title<input type="text" value={p.i18n[lang]?.role ?? ""} onChange={e => tr("role", e.target.value)} /></label>
    <label className="f">Biography<textarea value={p.i18n[lang]?.bio ?? ""} onChange={e => tr("bio", e.target.value)} /></label>
    <div><button className="btn">Save profile</button></div>
  </form>;
}
function ListEditor({ kind, notify }: { kind: string; notify: Notify }) {
  const [items, setItems] = useState<Item[]>([]), [lang, setLang] = useState<Locale>("en");
  const load = useCallback(() => api<Item[]>(`admin/items/${kind}`).then(setItems).catch(e => notify(e.message, true)), [kind, notify]);
  useEffect(() => { load(); }, [load]);
  const patch = (i: number, v: Partial<Item>) => setItems(items.map((x, j) => j === i ? { ...x, ...v } : x));
  async function save(it: Item) {
    const body = { position: it.position, published: it.published, period: it.period, i18n: it.i18n };
    try { await api(it.id ? `admin/items/${kind}/${it.id}` : `admin/items/${kind}`, it.id ? "PUT" : "POST", body); notify("Saved."); load(); } catch (x) { notify((x as Error).message, true); }
  }
  async function del(it: Item, i: number) {
    if (!it.id) return setItems(items.filter((_, j) => j !== i));
    if (!confirm("Delete this entry?")) return;
    await api(`admin/items/${kind}/${it.id}`, "DELETE"); load();
  }
  return <div style={{ ...col, maxWidth: 720 }}>
    <LangTabs value={lang} onChange={setLang} />
    {items.map((it, i) => <div key={it.id ?? `new${i}`} style={box}>
      {kind !== "skills" && <label className="f">Period<input type="text" value={it.period} onChange={e => patch(i, { period: e.target.value })} /></label>}
      <label className="f">Title<input type="text" value={it.i18n[lang]?.title ?? ""} onChange={e => patch(i, { i18n: { ...it.i18n, [lang]: { ...it.i18n[lang], title: e.target.value } } })} /></label>
      <label className="f">Description<textarea style={{ minHeight: 76 }} value={it.i18n[lang]?.description ?? ""} onChange={e => patch(i, { i18n: { ...it.i18n, [lang]: { ...it.i18n[lang], description: e.target.value } } })} /></label>
      <label className="f">Order<input type="number" value={it.position} onChange={e => patch(i, { position: Number(e.target.value) || 0 })} /></label>
      <label style={rowS}><input type="checkbox" checked={it.published} onChange={e => patch(i, { published: e.target.checked })} /> Published</label>
      <div style={rowS}><button className="btn" onClick={() => save(it)}>Save</button><button className="btn danger" onClick={() => del(it, i)}>Delete</button></div>
    </div>)}
    <div><button className="btn ghost" onClick={() => setItems([...items, { position: items.length, published: true, period: "", i18n: {} }])}>Add entry</button></div>
  </div>;
}
function SiteText({ notify, textKeys, defaults }: { notify: Notify } & Pick<Props, "textKeys" | "defaults">) {
  type S = { settings: { locale: Locale; content: Tr }[]; seo: { locale: Locale; title: string; description: string; ogImageMediaId: number | null }[] };
  const [data, setData] = useState<S>(), [lang, setLang] = useState<Locale>("en");
  useEffect(() => { api<S>("admin/settings").then(setData); }, []);
  if (!data) return <p>Loading…</p>;
  const content = { ...defaults[lang], ...data.settings.find(x => x.locale === lang)?.content };
  const seo = data.seo.find(x => x.locale === lang) ?? { locale: lang, title: "", description: "", ogImageMediaId: null };
  const setContent = (k: string, v: string) => setData({ ...data, settings: [...data.settings.filter(x => x.locale !== lang), { locale: lang, content: { ...content, [k]: v } }] });
  const setSeo = (v: Partial<typeof seo>) => setData({ ...data, seo: [...data.seo.filter(x => x.locale !== lang), { ...seo, ...v }] });
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { await api("admin/settings", "PUT", { locale: lang, content, seo: { title: seo.title, description: seo.description, ogImageMediaId: seo.ogImageMediaId } }); notify(`Saved ${localeNames[lang]}.`); } catch (x) { notify((x as Error).message, true); }
  }
  return <form style={{ ...col, maxWidth: 720 }} onSubmit={save}>
    <LangTabs value={lang} onChange={setLang} />
    <div style={box}><b>SEO</b>
      <label className="f">Page title<input type="text" value={seo.title} onChange={e => setSeo({ title: e.target.value })} required /></label>
      <label className="f">Meta description<textarea style={{ minHeight: 76 }} value={seo.description} onChange={e => setSeo({ description: e.target.value })} /></label>
      <ImageField label="Social sharing image (1200×630; empty = the included one)" value={seo.ogImageMediaId} onChange={id => setSeo({ ogImageMediaId: id })} notify={notify} /></div>
    <div style={box}><b>Homepage and interface text</b>
      {textKeys.filter(k => k !== "role").map(k => <label className="f" key={k}>{k}<input type="text" value={content[k] ?? ""} onChange={e => setContent(k, e.target.value)} /></label>)}</div>
    <div style={{ position: "sticky", bottom: 12 }}><button className="btn">Save {localeNames[lang]}</button></div>
  </form>;
}
function Messages({ notify }: { notify: Notify }) {
  type M = { id: number; name: string; email: string; message: string; locale: string; readAt: string | null; notified: boolean; createdAt: string };
  const [items, setItems] = useState<M[]>();
  const load = useCallback(() => api<M[]>("admin/messages").then(setItems).catch(e => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  if (!items) return <p>Loading…</p>;
  if (!items.length) return <p>No messages yet.</p>;
  return <div style={{ ...col, maxWidth: 720 }}>{items.map(m => <article key={m.id} style={{ ...box, background: m.readAt ? "#fff" : "var(--soft)" }}>
    <div><b>{m.name}</b> · <a href={`mailto:${m.email}`}>{m.email}</a><div style={{ fontSize: 12, color: "var(--muted)" }}>{new Date(m.createdAt).toLocaleString()} · {m.locale.toUpperCase()} · {m.notified ? "email notification sent" : "no email notification sent"}</div></div>
    <p style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</p>
    <div style={rowS}><button className="btn ghost" onClick={async () => { await api(`admin/messages/${m.id}`, "PATCH", { read: !m.readAt }); load(); }}>{m.readAt ? "Mark as unread" : "Mark as read"}</button>
    <button className="btn danger" onClick={async () => { if (confirm("Delete this message?")) { await api(`admin/messages/${m.id}`, "DELETE"); load(); } }}>Delete</button></div>
  </article>)}</div>;
}
function Account({ email, notify }: { email: string; notify: Notify }) {
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form);
    try { await api("admin/password", "POST", { current: f.get("current"), password: f.get("password") }); form.reset(); notify("Password changed. Other sessions were signed out."); } catch (x) { notify((x as Error).message, true); }
  }
  return <form className="form" style={{ marginTop: 0 }} onSubmit={save}>
    <p style={{ margin: 0 }}>Signed in as <b>{email}</b> (verified, with email code at every sign-in).</p>
    <label className="f">Current password<input type="password" name="current" required autoComplete="current-password" /></label>
    <label className="f">New password (12+ characters)<input type="password" name="password" required minLength={12} autoComplete="new-password" /></label>
    <div><button className="btn">Change password</button></div>
  </form>;
}
export function Dashboard({ email, textKeys, defaults }: Props) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview"), [note, setNote] = useState<{ msg: string; err: boolean } | null>(null);
  const notify = useCallback<Notify>((msg, err = false) => setNote({ msg, err }), []);
  return <div className="wrap" style={{ paddingBottom: 80 }}>
    <header className="top"><span className="brand">Portfolio admin</span><button className="btn ghost" onClick={async () => { await api("auth/logout", "POST", {}); location.href = "/admin/login"; }}>Log out</button></header>
    <nav style={{ ...rowS, borderBottom: "1px solid var(--line)", paddingBottom: 16, marginBottom: 24 }}>{tabs.map(t => <button key={t} className={`btn${t === tab ? "" : " ghost"}`} onClick={() => { setTab(t); setNote(null); }}>{t}</button>)}</nav>
    {note && <p className={`note${note.err ? " err" : ""}`} role="status" style={{ marginBottom: 20 }}>{note.msg}</p>}
    {tab === "Overview" && <Overview go={setTab} />}
    {tab === "Projects" && <Projects notify={notify} />}
    {tab === "Profile" && <ProfileForm notify={notify} />}
    {tab === "Experience" && <ListEditor key="experience" kind="experience" notify={notify} />}
    {tab === "Education" && <ListEditor key="education" kind="education" notify={notify} />}
    {tab === "Skills" && <ListEditor key="skills" kind="skills" notify={notify} />}
    {tab === "Site text & SEO" && <SiteText notify={notify} textKeys={textKeys} defaults={defaults} />}
    {tab === "Messages" && <Messages notify={notify} />}
    {tab === "Account" && <Account email={email} notify={notify} />}
  </div>;
}
