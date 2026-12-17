"use client";
import { useState } from "react";
import { api } from "@/components/api";
export default function Reset() {
  const [msg, setMsg] = useState(""), [done, setDone] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try { await api("auth/reset", "POST", { token: new URLSearchParams(location.search).get("token") ?? "", password: new FormData(e.currentTarget).get("password") }); setDone(true); setMsg("Password updated."); }
    catch (x) { setMsg((x as Error).message); }
  }
  return <main className="wrap" style={{ maxWidth: 440, paddingTop: 80 }}><h1 style={{ fontSize: 30 }}>Choose a new password</h1>
    {done ? <p><a className="btn" href="/admin/login">Sign in</a></p> : <form className="form" onSubmit={submit}>
      <label className="f">New password (12+ characters)<input type="password" name="password" required minLength={12} autoComplete="new-password" /></label>
      <div><button className="btn">Save password</button></div></form>}
    {msg && <p className="note" role="status">{msg}</p>}</main>;
}
