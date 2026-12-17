import nodemailer from "nodemailer";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { escapeHtml } from "./security";
export class MailNotConfiguredError extends Error {}
export type Mail = { to: string; subject: string; heading: string; body: string; action?: { label: string; url: string }; code?: string; replyTo?: string };
export function render(m: Mail) {
  const e = escapeHtml;
  return `<!doctype html><meta charset="utf-8"><div style="background:#f4f4f2;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#111">
<div style="max-width:520px;margin:auto;background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:32px">
<p style="margin:0 0 20px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#888">kenilbhungani.com</p>
<h1 style="margin:0 0 12px;font-size:22px;font-weight:600">${e(m.heading)}</h1>
<p style="margin:0;line-height:1.6;white-space:pre-wrap">${e(m.body)}</p>
${m.code ? `<p style="margin:24px 0 0;font-size:32px;letter-spacing:.3em;font-weight:600">${e(m.code)}</p>` : ""}
${m.action ? `<p style="margin:24px 0 0"><a href="${e(m.action.url)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px">${e(m.action.label)}</a></p><p style="margin:16px 0 0;font-size:12px;color:#888;word-break:break-all">${e(m.action.url)}</p>` : ""}
</div></div>`;
}
/** Resolves only if the message was handed off. Never reports success when mail is not configured. */
export async function sendMail(m: Mail): Promise<"smtp" | "file"> {
  const mode = process.env.MAIL_TRANSPORT;
  if (mode === "file") {
    const dir = path.join(process.cwd(), ".mail");
    await mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${m.subject.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.html`;
    await writeFile(path.join(dir, name), `<!-- To: ${escapeHtml(m.to)} | Subject: ${escapeHtml(m.subject)} -->\n${render(m)}`);
    console.log(`[mail:file] "${m.subject}" saved to .mail/${name} (not sent)`);
    return "file";
  }
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (mode !== "smtp" || !SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) throw new MailNotConfiguredError("Email is not configured: set MAIL_TRANSPORT and the SMTP_* variables.");
  const t = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 465), secure: (process.env.SMTP_SECURE ?? "true") === "true", auth: { user: SMTP_USER, pass: SMTP_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000 });
  await t.sendMail({ from: MAIL_FROM || SMTP_USER, to: m.to, replyTo: m.replyTo, subject: m.subject, html: render(m), text: [m.heading, m.body, m.code, m.action?.url].filter(Boolean).join("\n\n") });
  return "smtp";
}
