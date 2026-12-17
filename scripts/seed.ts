import "dotenv/config";
import { count, eq } from "drizzle-orm";
import { db, pool, schema as s } from "../src/db";
import { locales } from "../src/lib/i18n";
import { defaultText, defaultSeo } from "../src/lib/defaults";
import { hashPassword } from "../src/lib/security";
import { saveProject } from "../src/lib/projects";
import * as d from "../src/db/seed-data";
async function main() {
  // Idempotent: existing rows (including your edits) are never overwritten.
  if (!(await db.select().from(s.profile)).length) await db.insert(s.profile).values({ id: 1, ...d.seedProfile });
  for (const l of locales) {
    if (!(await db.select().from(s.siteSettings).where(eq(s.siteSettings.locale, l))).length) await db.insert(s.siteSettings).values({ locale: l, content: defaultText(l) });
    if (!(await db.select().from(s.seoMetadata).where(eq(s.seoMetadata.locale, l))).length) await db.insert(s.seoMetadata).values({ locale: l, ...defaultSeo[l] });
  }
  if (!(await db.select({ n: count() }).from(s.projects))[0].n)
    for (const p of d.seedProjects) await saveProject({ ...p, published: true, year: "", githubUrl: null, demoUrl: null, coverMediaId: null, diagramMediaId: null, gallery: [] });
  for (const [table, rows] of [[s.experience, d.seedExperience], [s.education, d.seedEducation], [s.skills, d.seedSkills.map(r => ({ ...r, period: "" }))]] as const)
    if (!(await db.select({ n: count() }).from(table))[0].n) await db.insert(table).values(rows.map((r, i) => ({ ...r, position: i })));
  if (!(await db.select({ n: count() }).from(s.adminUsers))[0].n) {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD ?? "";
    if (!email || pw.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env, then run the seed again.");
    await db.insert(s.adminUsers).values({ email, passwordHash: await hashPassword(pw) });
    console.log(`Admin account created for ${email}`);
  }
  console.log("Seed complete.");
}
main().then(() => pool.end()).catch(async (e) => { console.error(e.message); await pool.end(); process.exit(1); });
