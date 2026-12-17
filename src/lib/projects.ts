import { asc, eq, max } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { locales } from "./i18n";
import type { z } from "zod";
import type { project } from "./validation";
type Input = z.infer<typeof project>;
export async function listProjects(publishedOnly: boolean) {
  const rows = await db.select().from(s.projects).where(publishedOnly ? eq(s.projects.published, true) : undefined).orderBy(asc(s.projects.position), asc(s.projects.id));
  const trs = await db.select().from(s.projectTranslations);
  return rows.map(p => ({ ...p, translations: Object.fromEntries(trs.filter(t => t.projectId === p.id).map(t => [t.locale, t])) as Record<(typeof locales)[number], (typeof trs)[number]> }));
}
export type ProjectFull = Awaited<ReturnType<typeof listProjects>>[number];
export async function saveProject(input: Input, id?: number) {
  const { translations, ...cols } = input;
  return db.transaction(async tx => {
    let pid = id;
    if (pid) await tx.update(s.projects).set(cols).where(eq(s.projects.id, pid));
    else {
      const [{ m }] = await tx.select({ m: max(s.projects.position) }).from(s.projects);
      const [r] = await tx.insert(s.projects).values({ ...cols, position: (m ?? -1) + 1 });
      pid = r.insertId;
    }
    for (const l of locales) await tx.insert(s.projectTranslations).values({ projectId: pid, locale: l, ...translations[l] }).onDuplicateKeyUpdate({ set: translations[l] });
    return pid;
  });
}
