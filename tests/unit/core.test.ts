import { describe, expect, it, beforeAll, vi } from "vitest";
vi.mock("@/db", () => ({ db: {}, schema: {} }));
import { locales } from "@/lib/i18n";
import { defaultText, defaultSeo, textKeys } from "@/lib/defaults";
import { seedProjects, seedExperience, seedEducation, seedSkills, seedProfile } from "@/db/seed-data";
import * as v from "@/lib/validation";
import * as sec from "@/lib/security";
import { render, sendMail, MailNotConfiguredError } from "@/lib/mail";
import { payload } from "@/lib/home";
import type { Site } from "@/lib/content";
beforeAll(() => { process.env.AUTH_SECRET = "x".repeat(40); });

describe("translations", () => {
  it.each(locales)("%s has every UI string", l => {
    for (const k of textKeys) expect(defaultText(l)[k]?.trim(), k).toBeTruthy();
    expect(defaultSeo[l].title && defaultSeo[l].description).toBeTruthy();
  });
  it.each(locales)("%s has every seeded project field", l => {
    for (const p of seedProjects) for (const [k, x] of Object.entries(p.translations[l])) expect(x.trim(), `${p.slug}.${k}`).toBeTruthy();
  });
  it.each(locales)("%s has experience, education, skills and profile", l => {
    for (const r of [...seedExperience, ...seedEducation, ...seedSkills]) expect(r.i18n[l].title && r.i18n[l].description).toBeTruthy();
    expect(seedProfile.i18n[l].bio && seedProfile.i18n[l].role).toBeTruthy();
  });
});
describe("security helpers", () => {
  it("hashes passwords with Argon2id", async () => {
    const h = await sec.hashPassword("correct horse battery");
    expect(h).toMatch(/^\$argon2id\$/);
    expect(await sec.verifyPassword(h, "correct horse battery")).toBe(true);
    expect(await sec.verifyPassword(h, "wrong")).toBe(false);
  });
  it("binds an OTP hash to its challenge", () => {
    expect(sec.otpHash("a", "123456")).not.toBe(sec.otpHash("b", "123456"));
    expect(sec.newOtp()).toMatch(/^\d{6}$/);
  });
  it("escapes HTML and script-breaking JSON", () => {
    expect(sec.escapeHtml('<img onerror="x">')).not.toContain("<");
    expect(sec.jsonForHtml({ a: "</script><script>" })).not.toContain("</script>");
  });
  it("escapes CMS text handed to the 3D engine", () => {
    const evil = "<img src=x onerror=alert(1)>";
    const tr = { title: evil, shortTitle: evil, kind: evil, tagline: evil, overview: evil, approach: evil, stack: evil, status: evil };
    const site = { t: defaultText("en"), profile: { name: evil, email: "a@b.co", github: null, linkedin: null },
      projects: [{ slug: "x", technologies: [evil], year: evil, color1: "#ffffff", color2: "#000000", cover: "/a", icon: "/b", tr }] } as unknown as Site;
    const p = payload(site, "en");
    const { strap, ...rest } = p; // strap is drawn on a canvas, never parsed as HTML
    expect(strap).toBeTruthy();
    expect(JSON.stringify(rest)).not.toContain("<img");
  });
});
describe("validation", () => {
  it.each(["javascript:alert(1)", "data:text/html,x", "ftp://x.co"])("rejects %s as a link", u => {
    expect(v.profile.safeParse({ name: "K", email: "a@b.co", github: u, linkedin: "", avatarMediaId: null, i18n: {} }).success).toBe(false);
  });
  it("turns an empty link into null", () => {
    expect(v.profile.parse({ name: "K", email: "a@b.co", github: "", linkedin: "", avatarMediaId: null, i18n: {} }).github).toBeNull();
  });
  it("validates contact input", () => {
    expect(v.contact.safeParse({ name: " ", email: "a@b.co", message: "hello", locale: "en" }).success).toBe(false);
    expect(v.contact.safeParse({ name: "A", email: "nope", message: "hello", locale: "en" }).success).toBe(false);
    expect(v.contact.safeParse({ name: "A", email: "a@b.co", message: "hello", locale: "gu" }).success).toBe(true);
  });
  it("requires 12-character passwords and six-digit codes", () => {
    expect(v.password.safeParse("short").success).toBe(false);
    expect(v.otp.safeParse({ challenge: "x".repeat(20), code: "12ab56" }).success).toBe(false);
  });
});
describe("mail", () => {
  const m = { to: "a@b.co", subject: "t", heading: "<b>x</b>", body: "hi" };
  it("escapes template content", () => { expect(render(m)).not.toContain("<b>x</b>"); });
  it("refuses to report success when SMTP is not configured", async () => {
    process.env.MAIL_TRANSPORT = "smtp"; delete process.env.SMTP_PASSWORD;
    await expect(sendMail(m)).rejects.toBeInstanceOf(MailNotConfiguredError);
  });
});
