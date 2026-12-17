import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { HttpError } from "./http";
import { sendMail } from "./mail";
import { hashPassword, newOtp, newToken, otpHash, safeEqual, sha256, verifyPassword } from "./security";
const base = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
const inMin = (m: number) => new Date(Date.now() + m * 60e3);
let dummy: Promise<string> | undefined;

export async function beginLogin(email: string, password: string) {
  const [u] = await db.select().from(s.adminUsers).where(eq(s.adminUsers.email, email));
  const ok = await verifyPassword(u?.passwordHash ?? (await (dummy ??= hashPassword(newToken()))), password);
  if (!u || !ok) throw new HttpError(401, "Incorrect email or password.");
  if (!u.emailVerifiedAt) {
    const t = newToken();
    await db.insert(s.emailVerificationTokens).values({ userId: u.id, tokenHash: sha256(t), expiresAt: inMin(60) });
    await sendMail({ to: u.email, subject: "Verify your email", heading: "Verify your email", body: "Confirm this address to finish setting up your admin account. The link expires in one hour.", action: { label: "Verify email", url: `${base()}/admin/verify?token=${t}` } });
    return { step: "verify" as const };
  }
  const challenge = newToken(), code = newOtp();
  await db.insert(s.otpCodes).values({ userId: u.id, challengeHash: sha256(challenge), codeHash: otpHash(challenge, code), expiresAt: inMin(10) });
  await sendMail({ to: u.email, subject: "Your sign-in code", heading: "Your sign-in code", body: "Enter this code to sign in. It expires in 10 minutes and works once.", code });
  return { step: "otp" as const, challenge };
}
export async function finishLogin(challenge: string, code: string) {
  const h = sha256(challenge);
  const [upd] = await db.update(s.otpCodes).set({ attempts: sql`${s.otpCodes.attempts} + 1` })
    .where(and(eq(s.otpCodes.challengeHash, h), isNull(s.otpCodes.usedAt), gt(s.otpCodes.expiresAt, new Date()), sql`${s.otpCodes.attempts} < 5`));
  if (!upd.affectedRows) throw new HttpError(401, "That code has expired. Sign in again.");
  const [row] = await db.select().from(s.otpCodes).where(eq(s.otpCodes.challengeHash, h));
  if (!safeEqual(row.codeHash, otpHash(challenge, code))) throw new HttpError(401, "Incorrect code.");
  const [used] = await db.update(s.otpCodes).set({ usedAt: new Date() }).where(and(eq(s.otpCodes.id, row.id), isNull(s.otpCodes.usedAt)));
  if (!used.affectedRows) throw new HttpError(401, "That code has already been used.");
  return row.userId;
}
export async function verifyEmail(token: string) {
  const [t] = await db.select().from(s.emailVerificationTokens).where(and(eq(s.emailVerificationTokens.tokenHash, sha256(token)), isNull(s.emailVerificationTokens.usedAt), gt(s.emailVerificationTokens.expiresAt, new Date())));
  if (!t) throw new HttpError(400, "This link is invalid or has expired. Sign in again to get a new one.");
  await db.transaction(async tx => {
    await tx.update(s.emailVerificationTokens).set({ usedAt: new Date() }).where(eq(s.emailVerificationTokens.id, t.id));
    await tx.update(s.adminUsers).set({ emailVerifiedAt: new Date() }).where(eq(s.adminUsers.id, t.userId));
  });
}
export async function requestReset(email: string) {
  const [u] = await db.select().from(s.adminUsers).where(eq(s.adminUsers.email, email));
  if (!u) return;
  const t = newToken();
  await db.insert(s.passwordResetTokens).values({ userId: u.id, tokenHash: sha256(t), expiresAt: inMin(30) });
  await sendMail({ to: u.email, subject: "Reset your password", heading: "Reset your password", body: "Use this link to choose a new password. It expires in 30 minutes. If you did not ask for it, ignore this email.", action: { label: "Choose a new password", url: `${base()}/admin/reset?token=${t}` } });
}
export async function resetPassword(token: string, password: string) {
  const passwordHash = await hashPassword(password);
  await db.transaction(async tx => {
    const [t] = await tx.select().from(s.passwordResetTokens).where(and(eq(s.passwordResetTokens.tokenHash, sha256(token)), isNull(s.passwordResetTokens.usedAt), gt(s.passwordResetTokens.expiresAt, new Date()))).for("update");
    if (!t) throw new HttpError(400, "This link is invalid or has expired.");
    await tx.update(s.passwordResetTokens).set({ usedAt: new Date() }).where(eq(s.passwordResetTokens.userId, t.userId));
    await tx.update(s.adminUsers).set({ passwordHash }).where(eq(s.adminUsers.id, t.userId));
    await tx.delete(s.sessions).where(eq(s.sessions.userId, t.userId));
    await tx.delete(s.otpCodes).where(eq(s.otpCodes.userId, t.userId));
  });
}
