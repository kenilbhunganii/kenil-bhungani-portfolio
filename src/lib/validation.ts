import { z } from "zod";
import { locales } from "./i18n";
const clean = (max: number) => z.string().trim().max(max).transform(v => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""));
const url = z.union([z.literal(""), z.null(), z.string().trim().max(500).url().refine(u => /^https?:\/\//i.test(u), "Must start with http:// or https://")]).transform(v => v || null);
const email = z.string().trim().toLowerCase().email().max(191);
export const password = z.string().min(12, "Use at least 12 characters").max(200);
export const login = z.object({ email, password: z.string().min(1).max(200) });
export const otp = z.object({ challenge: z.string().min(10).max(200), code: z.string().regex(/^\d{6}$/) });
export const token = z.object({ token: z.string().min(10).max(200) });
export const forgot = z.object({ email });
export const reset = z.object({ token: z.string().min(10).max(200), password });
export const changePassword = z.object({ current: z.string().min(1).max(200), password });
export const contact = z.object({ name: clean(160).pipe(z.string().min(1)), email, message: clean(5000).pipe(z.string().min(2)), locale: z.enum(locales), website: z.string().max(200).optional() });
const tr = z.object({ title: clean(255).pipe(z.string().min(1)), shortTitle: clean(120).pipe(z.string().min(1)), kind: clean(160), tagline: clean(1000), overview: clean(8000), approach: clean(8000), stack: clean(8000), status: clean(8000) });
export const project = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens").max(120),
  published: z.boolean(), technologies: z.array(clean(80)).max(40), year: clean(40), githubUrl: url, demoUrl: url,
  color1: z.string().regex(/^#[0-9a-f]{6}$/i), color2: z.string().regex(/^#[0-9a-f]{6}$/i),
  coverMediaId: z.number().int().nullable(), diagramMediaId: z.number().int().nullable(), gallery: z.array(z.number().int()).max(30),
  translations: z.object({ en: tr, fr: tr, gu: tr, hi: tr }),
});
export const reorder = z.object({ ids: z.array(z.number().int()).min(1).max(500) });
const i18n = z.partialRecord(z.enum(locales), z.record(z.string().max(60), clean(5000)));
export const listItem = z.object({ position: z.number().int(), published: z.boolean(), period: clean(120), i18n });
export const profile = z.object({ name: clean(160).pipe(z.string().min(1)), email, github: url, linkedin: url, avatarMediaId: z.number().int().nullable(), i18n });
export const settings = z.object({ locale: z.enum(locales), content: z.record(z.string().max(60), clean(5000)), seo: z.object({ title: clean(255).pipe(z.string().min(1)), description: clean(1000), ogImageMediaId: z.number().int().nullable() }) });
