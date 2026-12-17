"use client";
import { useState } from "react";
export function ContactForm({ locale, t }: { locale: string; t: Record<string, string> }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("busy");
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.get("name"), email: f.get("email"), message: f.get("message"), website: f.get("website"), locale }) });
      setState(r.ok ? "done" : "error");
    } catch { setState("error"); }
  }
  if (state === "done") return <p className="note" role="status" style={{ margin: "36px 0" }}>{t.formDone}</p>;
  return <form className="form" onSubmit={submit}>
    <label className="f">{t.formName}<input type="text" name="name" required maxLength={160} autoComplete="name" /></label>
    <label className="f">{t.formEmail}<input type="email" name="email" required maxLength={191} autoComplete="email" /></label>
    <label className="f">{t.formMessage}<textarea name="message" required minLength={2} maxLength={5000} /></label>
    <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    {state === "error" && <p className="note err" role="alert">{t.formError}</p>}
    <div><button className="btn" disabled={state === "busy"}>{state === "busy" ? t.formSending : t.formSend}</button></div>
  </form>;
}
