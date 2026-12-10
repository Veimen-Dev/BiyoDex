"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Sign in failed."); return; }
      router.replace("/admin"); router.refresh();
    } catch { setError("Sign in is temporarily unavailable."); }
    finally { setBusy(false); }
  }
  return <form className="admin-login-form panel" onSubmit={submit}>
    <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254}/></label>
    <label>Password<input type="password" name="password" autoComplete="current-password" minLength={14} required maxLength={200}/></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="admin-action-button" type="submit" disabled={busy}>{busy ? "CHECKING ACCESS…" : "SIGN IN ↗"}</button>
    <small>Only accounts with the database ADMIN role can enter the admin workspace.</small>
  </form>;
}
