import { db, schema as s } from "@/db";
import { handler, body, log } from "@/lib/http";
import { settings } from "@/lib/validation";
export const GET = handler(async () => ({ settings: await db.select().from(s.siteSettings), seo: await db.select().from(s.seoMetadata) }), { admin: true });
export const PUT = handler(async req => {
  const b = await body(req, settings);
  await db.transaction(async tx => {
    await tx.insert(s.siteSettings).values({ locale: b.locale, content: b.content }).onDuplicateKeyUpdate({ set: { content: b.content } });
    await tx.insert(s.seoMetadata).values({ locale: b.locale, ...b.seo }).onDuplicateKeyUpdate({ set: b.seo });
  });
  await log(`Updated site text and SEO (${b.locale})`);
}, { admin: true });
