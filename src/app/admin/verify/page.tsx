"use client";
import { useState } from "react";
import { api } from "@/components/api";
export default function Verify() {
  const [msg, setMsg] = useState(""), [done, setDone] = useState(false);
  async function go() {
    try { await api("auth/verify", "POST", { token: new URLSearchParams(location.search).get("token") ?? "" }); setDone(true); setMsg("Your email is verified. You can sign in now."); }
    catch (x) { setMsg((x as Error).message); }
  }
  return <main className="wrap" style={{ maxWidth: 440, paddingTop: 80 }}><h1 style={{ fontSize: 30 }}>Verify your email</h1>
    {msg && <p className="note" role="status">{msg}</p>}
    <p>{done ? <a className="btn" href="/admin/login">Sign in</a> : <button className="btn" onClick={go}>Confirm my email</button>}</p></main>;
}
