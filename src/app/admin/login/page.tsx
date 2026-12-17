"use client";
import { useState } from "react";
import { api } from "@/components/api";
export default function Login() {
  const [step, setStep] = useState<"login" | "otp" | "verify" | "forgot" | "sent">("login");
  const [challenge, setChallenge] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (step === "login") { const r = await api<{ step: "otp" | "verify"; challenge?: string }>("auth/login", "POST", f); setChallenge(r.challenge ?? ""); setStep(r.step); }
      else if (step === "otp") { await api("auth/otp", "POST", { challenge, code: f.code }); location.href = "/admin"; }
      else if (step === "forgot") { await api("auth/forgot", "POST", f); setStep("sent"); }
    } catch (x) { setError((x as Error).message); }
    setBusy(false);
  }
  return <main className="wrap" style={{ maxWidth: 440, paddingTop: 80 }}>
    <h1 style={{ fontSize: 30 }}>{{ login: "Admin sign in", otp: "Enter your code", verify: "Check your email", forgot: "Reset password", sent: "Check your email" }[step]}</h1>
    {step === "verify" && <p>Your address has to be verified first. A verification link has been issued; open it, then sign in again. (With MAIL_TRANSPORT=file it is in the <code>.mail</code> folder.)</p>}
    {step === "sent" && <p>If that address belongs to the admin account, a reset link has been issued. It expires in 30 minutes.</p>}
    {["login", "otp", "forgot"].includes(step) && <form className="form" onSubmit={run} key={step}>
      {step !== "otp" && <label className="f">Email<input type="email" name="email" required autoComplete="username" autoFocus /></label>}
      {step === "login" && <label className="f">Password<input type="password" name="password" required autoComplete="current-password" /></label>}
      {step === "otp" && <label className="f">6-digit code from your email<input type="text" name="code" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" autoFocus /></label>}
      {error && <p className="note err" role="alert">{error}</p>}
      <div style={{ display: "flex", gap: 8 }}><button className="btn" disabled={busy}>{step === "login" ? "Continue" : step === "otp" ? "Sign in" : "Send reset link"}</button>
      <button type="button" className="btn ghost" onClick={() => { setError(""); setStep(step === "login" ? "forgot" : "login"); }}>{step === "login" ? "Forgot password" : "Back"}</button></div>
    </form>}
    {["verify", "sent"].includes(step) && <button className="btn ghost" onClick={() => setStep("login")}>Back to sign in</button>}
  </main>;
}
