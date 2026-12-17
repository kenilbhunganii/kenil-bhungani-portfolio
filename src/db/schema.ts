import { mysqlTable, int, varchar, text, boolean, datetime, json, index, uniqueIndex, mysqlEnum } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";
const id = () => int("id").autoincrement().primaryKey();
const created = () => datetime("created_at").notNull().default(sql`CURRENT_TIMESTAMP`);
const updated = () => datetime("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`).$onUpdate(() => new Date());
type I18n = Record<string, Record<string, string>>;

export const adminUsers = mysqlTable("admin_users", {
  id: id(), email: varchar("email", { length: 191 }).notNull(), passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  emailVerifiedAt: datetime("email_verified_at"), createdAt: created(), updatedAt: updated(),
}, t => [uniqueIndex("admin_users_email_uq").on(t.email)]);

const userFk = () => int("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" });
export const sessions = mysqlTable("auth_sessions", {
  id: id(), userId: userFk(), tokenHash: varchar("token_hash", { length: 64 }).notNull(), expiresAt: datetime("expires_at").notNull(), createdAt: created(),
}, t => [uniqueIndex("sessions_token_uq").on(t.tokenHash), index("sessions_expiry_idx").on(t.expiresAt)]);
export const emailVerificationTokens = mysqlTable("email_verification_tokens", {
  id: id(), userId: userFk(), tokenHash: varchar("token_hash", { length: 64 }).notNull(), expiresAt: datetime("expires_at").notNull(), usedAt: datetime("used_at"), createdAt: created(),
}, t => [uniqueIndex("evt_token_uq").on(t.tokenHash)]);
export const otpCodes = mysqlTable("otp_codes", {
  id: id(), userId: userFk(), challengeHash: varchar("challenge_hash", { length: 64 }).notNull(), codeHash: varchar("code_hash", { length: 64 }).notNull(),
  attempts: int("attempts").notNull().default(0), expiresAt: datetime("expires_at").notNull(), usedAt: datetime("used_at"), createdAt: created(),
}, t => [uniqueIndex("otp_challenge_uq").on(t.challengeHash)]);
export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id: id(), userId: userFk(), tokenHash: varchar("token_hash", { length: 64 }).notNull(), expiresAt: datetime("expires_at").notNull(), usedAt: datetime("used_at"), createdAt: created(),
}, t => [uniqueIndex("prt_token_uq").on(t.tokenHash)]);
export const rateLimits = mysqlTable("rate_limits", {
  bucket: varchar("bucket", { length: 191 }).primaryKey(), hits: int("hits").notNull(), resetAt: datetime("reset_at").notNull(),
}, t => [index("rate_limits_reset_idx").on(t.resetAt)]);

export const media = mysqlTable("media", {
  id: id(), filename: varchar("filename", { length: 191 }).notNull(), width: int("width").notNull(), height: int("height").notNull(), sizeBytes: int("size_bytes").notNull(), createdAt: created(),
}, t => [uniqueIndex("media_filename_uq").on(t.filename)]);

export const projects = mysqlTable("projects", {
  id: id(), slug: varchar("slug", { length: 120 }).notNull(), position: int("position").notNull().default(0), published: boolean("published").notNull().default(false),
  technologies: json("technologies").$type<string[]>().notNull(), year: varchar("year", { length: 40 }).notNull().default(""),
  githubUrl: varchar("github_url", { length: 500 }), demoUrl: varchar("demo_url", { length: 500 }),
  color1: varchar("color1", { length: 7 }).notNull().default("#d9d6cf"), color2: varchar("color2", { length: 7 }).notNull().default("#57534e"),
  coverMediaId: int("cover_media_id").references(() => media.id, { onDelete: "set null" }),
  diagramMediaId: int("diagram_media_id").references(() => media.id, { onDelete: "set null" }),
  gallery: json("gallery").$type<number[]>().notNull(), createdAt: created(), updatedAt: updated(),
}, t => [uniqueIndex("projects_slug_uq").on(t.slug), index("projects_pub_pos_idx").on(t.published, t.position)]);
export const projectTranslations = mysqlTable("project_translations", {
  id: id(), projectId: int("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  locale: mysqlEnum("locale", ["en", "fr", "gu", "hi"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(), shortTitle: varchar("short_title", { length: 120 }).notNull(), kind: varchar("kind", { length: 160 }).notNull(),
  tagline: text("tagline").notNull(), overview: text("overview").notNull(), approach: text("approach").notNull(), stack: text("stack").notNull(), status: text("status").notNull(),
}, t => [uniqueIndex("project_locale_uq").on(t.projectId, t.locale)]);

export const profile = mysqlTable("profile", {
  id: int("id").primaryKey(), name: varchar("name", { length: 160 }).notNull(), email: varchar("email", { length: 191 }).notNull(),
  github: varchar("github", { length: 500 }), linkedin: varchar("linkedin", { length: 500 }),
  avatarMediaId: int("avatar_media_id").references(() => media.id, { onDelete: "set null" }),
  i18n: json("i18n").$type<I18n>().notNull(), updatedAt: updated(),
});
const listCols = () => ({ id: id(), position: int("position").notNull().default(0), published: boolean("published").notNull().default(true),
  period: varchar("period", { length: 120 }).notNull().default(""), i18n: json("i18n").$type<I18n>().notNull(), createdAt: created(), updatedAt: updated() });
export const skills = mysqlTable("skills", listCols(), t => [index("skills_pos_idx").on(t.position)]);
export const experience = mysqlTable("experience", listCols(), t => [index("experience_pos_idx").on(t.position)]);
export const education = mysqlTable("education", listCols(), t => [index("education_pos_idx").on(t.position)]);

export const contactMessages = mysqlTable("contact_messages", {
  id: id(), name: varchar("name", { length: 160 }).notNull(), email: varchar("email", { length: 191 }).notNull(), message: text("message").notNull(),
  locale: varchar("locale", { length: 5 }).notNull(), readAt: datetime("read_at"), notified: boolean("notified").notNull().default(false), createdAt: created(),
}, t => [index("contact_created_idx").on(t.createdAt)]);
export const siteSettings = mysqlTable("site_settings", {
  id: id(), locale: mysqlEnum("locale", ["en", "fr", "gu", "hi"]).notNull(), content: json("content").$type<Record<string, string>>().notNull(), updatedAt: updated(),
}, t => [uniqueIndex("site_settings_locale_uq").on(t.locale)]);
export const seoMetadata = mysqlTable("seo_metadata", {
  id: id(), locale: mysqlEnum("locale", ["en", "fr", "gu", "hi"]).notNull(), title: varchar("title", { length: 255 }).notNull(), description: text("description").notNull(),
  ogImageMediaId: int("og_image_media_id").references(() => media.id, { onDelete: "set null" }), updatedAt: updated(),
}, t => [uniqueIndex("seo_locale_uq").on(t.locale)]);
export const activity = mysqlTable("activity_log", {
  id: id(), action: varchar("action", { length: 255 }).notNull(), createdAt: created(),
}, t => [index("activity_created_idx").on(t.createdAt)]);
