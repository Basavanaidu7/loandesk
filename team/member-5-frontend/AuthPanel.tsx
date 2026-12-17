"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";

type User = { id: string; email: string };

export function AuthPanel({ onSuccess }: { onSuccess: (user: User) => void }) {
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (creating && password !== confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const route = creating ? "/api/auth/signup" : "/api/auth/login";
      const response = await fetch(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      onSuccess(data.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-glow glow-one" /><div className="auth-glow glow-two" />
      <form className="auth-card animate-in" onSubmit={submit}>
        <div className="logo"><span className="logo-icon">L</span> LENDWISE</div>
        <span className="eyebrow">MONGODB LOAN MANAGEMENT</span>
        <h1>{creating ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">{creating ? "Set up a secure account for your loan desk." : "Sign in to manage your customers and repayments."}</p>
        <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" autoComplete="email" required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" minLength={creating ? 8 : undefined} autoComplete={creating ? "new-password" : "current-password"} required /></label>
        {creating && <label>Confirm password<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Type your password again" minLength={8} required /></label>}
        {error && <div className="alert-error">{error}</div>}
        <button className="button button-blue full-button" disabled={busy}>{busy ? "Please wait…" : creating ? "Create account" : "Sign in"}<ArrowRight size={17} /></button>
        <button className="switch-auth" type="button" onClick={() => { setCreating(!creating); setError(""); }}>{creating ? "Already have an account? Sign in" : "New here? Create an account"}</button>
        <div className="secure-note"><LockKeyhole size={14} /> Passwords are hashed and stored in MongoDB</div>
      </form>
    </main>
  );
}
