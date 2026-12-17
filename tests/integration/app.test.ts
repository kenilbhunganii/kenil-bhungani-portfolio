/**
 * Runs the production build against a real MySQL database.
 * Needs: npm run build, a migrated + seeded database, and a .env with ADMIN_EMAIL / ADMIN_PASSWORD.
 * It uses a throwaway admin account and deletes everything it creates.
 */
import "dotenv/config";
import { spawn, type ChildProcess } from "node:child_process";
import { readdirSync, readFileSync, mkdirSync, rmSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mysql from "mysql2/promise";
import sharp from "sharp";
import { hashPassword } from "@/lib/security";

const PORT = 3123, BASE = `http://localhost:${PORT}`;
const EMAIL = "integration-test@example.invalid";
let pw = "integration-pass-1", server: ChildProcess, conn: mysql.Connection, cookie = "";
const q = async (sql: string, args: unknown[] = []) => (await conn.query(sql, args))[0] as Record<string, never>[];
const call = (path: string, method = "GET", data?: unknown, headers: Record<string, string> = {}) =>
  fetch(BASE + path, { method, redirect: "manual", headers: { Origin: BASE, Cookie: cookie, ...(data !== undefined ? { "Content-Type": "application/json" } : {}), ...headers }, body: data !== undefined ? JSON.stringify(data) : undefined });
function mail(subject: string) {
  const f = readdirSync(".mail").filter(x => x.includes(subject)).sort().pop();
  if (!f) throw new Error(`no mail ${subject}`);
  return readFileSync(`.mail/${f}`, "utf8");
}
const clearLimits = () => q("DELETE FROM rate_limits");
let projectId = 0;
const tr = { title: "Test project", shortTitle: "Test", kind: "Test", tagline: "t", overview: "o", approach: "a", stack: "s", status: "x" };
const project = { slug: "integration-test-project", published: false, technologies: ["TS"], year: "", githubUrl: "", demoUrl: "", color1: "#ffffff", color2: "#000000", coverMediaId: null, diagramMediaId: null, gallery: [], translations: { en: tr, fr: { ...tr, title: "Projet test" }, gu: tr, hi: tr } };

beforeAll(async () => {
  const uri = process.env.DATABASE_URL!;
  conn = await mysql.createConnection({ uri, allowPublicKeyRetrieval: true } as mysql.ConnectionOptions);
  await q("DELETE FROM admin_users WHERE email = ?", [EMAIL]);
  await q("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)", [EMAIL, await hashPassword(pw)]);
  await clearLimits();
  mkdirSync(".mail", { recursive: true });
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env: { ...process.env, NODE_ENV: "production", APP_URL: BASE, MAIL_TRANSPORT: "file" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`${BASE}/admin/login`); return; } catch { await new Promise(r => setTimeout(r, 500)); } }
  throw new Error("server did not start");
}, 60000);
afterAll(async () => {
  server?.kill();
  await q("DELETE FROM admin_users WHERE email = ?", [EMAIL]);
  await q("DELETE FROM projects WHERE slug = ?", [project.slug]);
  await q("DELETE FROM contact_messages WHERE email = ?", ["visitor@example.invalid"]);
  await clearLimits();
  await conn?.end();
  rmSync(".mail", { recursive: true, force: true });
});

describe("public routes", () => {
  it("redirects / to /en", async () => {
    const r = await call("/"); expect(r.status).toBe(307); expect(r.headers.get("location")).toContain("/en");
  });
  for (const l of ["en", "fr", "gu", "hi"]) {
    for (const p of ["", "/projects", "/contact", "/projects/multi-agent-rag", "/projects/sentiment-analysis", "/projects/waste-classification", "/projects/image-classification", "/projects/projexai"]) {
      it(`/${l}${p}`, async () => {
        const r = await call(`/${l}${p}`); expect(r.status).toBe(200);
        const html = await r.text();
        expect(html).toMatch(new RegExp(`<html[^>]*lang="${l}"`));
        expect(html).toMatch(/rel="canonical"/);
      });
    }
  }
  it.each(["/de", "/en/projects/nope"])("404 for %s", async p => { expect((await call(p)).status).toBe(404); });
  it.each(["/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/og.jpg", "/avatar.webp", "/icon-32.png", "/engine/macbook/macbook.glb", "/engine/macbook/room/room.glb", "/vendor/three/three.js"])("serves %s", async p => { expect((await call(p)).status).toBe(200); });
  it("sends security headers", async () => {
    const r = await call("/en");
    expect(r.headers.get("content-security-policy")).toContain("frame-ancestors 'self'");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
describe("contact form", () => {
  const msg = { name: "Visitor", email: "visitor@example.invalid", message: "Hello there", locale: "fr" };
  it("stores a valid message and does not claim an email was sent", async () => {
    expect((await call("/api/contact", "POST", msg)).status).toBe(200);
    const rows = await q("SELECT notified FROM contact_messages WHERE email = ?", [msg.email]);
    expect(rows).toHaveLength(1); expect(rows[0].notified).toBe(0);
  });
  it("rejects invalid input", async () => { expect((await call("/api/contact", "POST", { ...msg, email: "x" })).status).toBe(400); });
  it("rejects cross-origin posts", async () => { expect((await call("/api/contact", "POST", msg, { Origin: "https://evil.example" })).status).toBe(403); });
  it("silently drops honeypot submissions", async () => {
    expect((await call("/api/contact", "POST", { ...msg, website: "spam" })).status).toBe(200);
    expect(await q("SELECT id FROM contact_messages WHERE email = ?", [msg.email])).toHaveLength(1);
  });
  it("rate limits", async () => {
    let last = 0;
    for (let i = 0; i < 8; i++) last = (await call("/api/contact", "POST", msg)).status;
    expect(last).toBe(429);
  });
});
describe("authentication", () => {
  let challenge = "";
  it("protects admin pages and APIs", async () => {
    expect((await call("/admin")).status).toBe(307);
    for (const p of ["overview", "projects", "messages", "profile", "settings", "media", "items/skills"]) expect((await call(`/api/admin/${p}`)).status, p).toBe(401);
    expect((await call("/api/admin/projects", "POST", project)).status).toBe(401);
  });
  it("rejects a wrong password", async () => { expect((await call("/api/auth/login", "POST", { email: EMAIL, password: "nope" })).status).toBe(401); });
  it("requires email verification first", async () => {
    expect((await (await call("/api/auth/login", "POST", { email: EMAIL, password: pw })).json()).step).toBe("verify");
    const token = mail("verify-your-email").match(/token=([\w-]+)/)![1];
    expect((await call("/api/auth/verify", "POST", { token })).status).toBe(200);
    expect((await call("/api/auth/verify", "POST", { token })).status).toBe(400);
  });
  it("then requires an OTP, and rejects a wrong one", async () => {
    const j = await (await call("/api/auth/login", "POST", { email: EMAIL, password: pw })).json();
    expect(j.step).toBe("otp"); challenge = j.challenge;
    const code = mail("sign-in-code").match(/font-weight:600">(\d{6})</)![1];
    const r = await call("/api/auth/otp", "POST", { challenge, code: code === "000000" ? "111111" : "000000" });
    expect(r.status).toBe(401); expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("signs in with the right OTP using an HttpOnly, SameSite=Strict cookie; the code works once", async () => {
    const code = mail("sign-in-code").match(/font-weight:600">(\d{6})</)![1];
    const r = await call("/api/auth/otp", "POST", { challenge, code });
    expect(r.status).toBe(200);
    const sc = r.headers.get("set-cookie")!;
    expect(sc).toMatch(/HttpOnly/i); expect(sc).toMatch(/SameSite=strict/i);
    expect((await call("/api/auth/otp", "POST", { challenge, code })).status).toBe(401);
    cookie = sc.split(";")[0];
    expect((await call("/api/admin/overview")).status).toBe(200);
  });
  it("stores only a hash of the session token", async () => {
    expect(await q("SELECT id FROM auth_sessions WHERE token_hash = ?", [cookie.split("=")[1]])).toHaveLength(0);
  });
});
describe("CMS", () => {
  it("creates a draft that is not public", async () => {
    const r = await call("/api/admin/projects", "POST", project);
    expect(r.status).toBe(200); projectId = (await r.json()).id;
    expect((await call(`/en/projects/${project.slug}`)).status).toBe(404);
  });
  it("publishes it, in French too", async () => {
    expect((await call(`/api/admin/projects/${projectId}`, "PUT", { ...project, published: true })).status).toBe(200);
    expect(await (await call(`/fr/projects/${project.slug}`)).text()).toContain("Projet test");
    expect(await (await call("/fr")).text()).toContain(project.slug);
  });
  it("rejects a duplicate slug", async () => { expect((await call("/api/admin/projects", "POST", project)).status).toBe(409); });
  it("rejects javascript: links", async () => { expect((await call(`/api/admin/projects/${projectId}`, "PUT", { ...project, demoUrl: "javascript:alert(1)" })).status).toBe(400); });
  it("reorders", async () => {
    const list = await (await call("/api/admin/projects")).json() as { id: number }[];
    const ids = list.map(p => p.id);
    expect((await call("/api/admin/projects/reorder", "POST", { ids: [projectId, ...ids.filter(i => i !== projectId)] })).status).toBe(200);
    expect((await (await call("/api/admin/projects")).json())[0].id).toBe(projectId);
    await call("/api/admin/projects/reorder", "POST", { ids });
  });
  it("uploads and serves a real image, rejects a fake one", async () => {
    const up = (bytes: Uint8Array, name: string) => { const fd = new FormData(); fd.append("file", new Blob([bytes as BlobPart]), name); return fetch(`${BASE}/api/admin/media`, { method: "POST", headers: { Origin: BASE, Cookie: cookie }, body: fd }); };
    const png = await sharp({ create: { width: 20, height: 20, channels: 3, background: "#fff" } }).png().toBuffer();
    const ok = await up(new Uint8Array(png), "a.png"); expect(ok.status).toBe(200);
    const { id } = await ok.json();
    expect((await call(`/media/${id}`)).headers.get("content-type")).toBe("image/webp");
    expect((await up(new TextEncoder().encode("<script>"), "a.png")).status).toBe(400);
    const [m] = await q("SELECT filename FROM media WHERE id = ?", [id]);
    await q("DELETE FROM media WHERE id = ?", [id]); rmSync(`storage/uploads/${m.filename}`);
  });
  it("adds, edits and deletes list entries", async () => {
    const body = { position: 99, published: true, period: "", i18n: { en: { title: "TmpSkill", description: "d" } } };
    const { id } = await (await call("/api/admin/items/skills", "POST", body)).json();
    expect(await (await call("/en/contact")).text()).toContain("TmpSkill");
    expect((await call(`/api/admin/items/skills/${id}`, "PUT", { ...body, published: false })).status).toBe(200);
    expect(await (await call("/en/contact")).text()).not.toContain("TmpSkill");
    expect((await call(`/api/admin/items/skills/${id}`, "DELETE")).status).toBe(200);
  });
  it("edits profile and site text, reflected on the site", async () => {
    const prof = await (await call("/api/admin/profile")).json();
    const body = { name: prof.name, email: prof.email, github: prof.github ?? "", linkedin: prof.linkedin ?? "", avatarMediaId: prof.avatarMediaId, i18n: prof.i18n };
    expect((await call("/api/admin/profile", "PUT", { ...body, linkedin: "https://www.linkedin.com/in/example-test" })).status).toBe(200);
    expect(await (await call("/en")).text()).toContain("linkedin.com/in/example-test");
    expect((await call("/api/admin/profile", "PUT", body)).status).toBe(200);
    const all = await (await call("/api/admin/settings")).json();
    const s = all.settings.find((x: { locale: string }) => x.locale === "hi"), seo = all.seo.find((x: { locale: string }) => x.locale === "hi");
    const save = (content: unknown) => call("/api/admin/settings", "PUT", { locale: "hi", content, seo: { title: seo.title, description: seo.description, ogImageMediaId: seo.ogImageMediaId } });
    expect((await save({ ...s.content, gateNote: "CMS-CHECK" })).status).toBe(200);
    expect(await (await call("/hi")).text()).toContain("CMS-CHECK");
    expect((await save(s.content)).status).toBe(200);
  });
  it("marks a message read and deletes it", async () => {
    const list = await (await call("/api/admin/messages")).json() as { id: number; email: string }[];
    const m = list.find(x => x.email === "visitor@example.invalid")!;
    expect((await call(`/api/admin/messages/${m.id}`, "PATCH", { read: true })).status).toBe(200);
    expect((await call(`/api/admin/messages/${m.id}`, "DELETE")).status).toBe(200);
  });
  it("deletes a project and cascades to its translations", async () => {
    expect((await call(`/api/admin/projects/${projectId}`, "DELETE")).status).toBe(200);
    expect(await q("SELECT id FROM project_translations WHERE project_id = ?", [projectId])).toHaveLength(0);
  });
});
describe("account", () => {
  it("changes the password", async () => {
    expect((await call("/api/admin/password", "POST", { current: "wrong", password: "integration-pass-2" })).status).toBe(400);
    const r = await call("/api/admin/password", "POST", { current: pw, password: "integration-pass-2" });
    expect(r.status).toBe(200); pw = "integration-pass-2";
    cookie = r.headers.get("set-cookie")!.split(";")[0];
  });
  it("logs out server-side", async () => {
    const old = cookie;
    expect((await call("/api/auth/logout", "POST", {})).status).toBe(200);
    cookie = old; expect((await call("/api/admin/overview")).status).toBe(401);
  });
  it("resets the password with a single-use link", async () => {
    expect((await call("/api/auth/forgot", "POST", { email: EMAIL })).status).toBe(200);
    const token = mail("reset-your-password").match(/token=([\w-]+)/)![1];
    expect((await call("/api/auth/reset", "POST", { token, password: "integration-pass-3" })).status).toBe(200);
    expect((await call("/api/auth/reset", "POST", { token, password: "integration-pass-4" })).status).toBe(400);
    expect((await call("/api/auth/login", "POST", { email: EMAIL, password: pw })).status).toBe(401);
    expect((await (await call("/api/auth/login", "POST", { email: EMAIL, password: "integration-pass-3" })).json()).step).toBe("otp");
  });
});
