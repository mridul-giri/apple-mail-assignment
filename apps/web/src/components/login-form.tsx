"use client";

import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";

// The seed admin user, written in at build time by next.config.ts (D62).
const PREFILL_EMAIL = process.env.PREFILL_LOGIN_EMAIL ?? "";
const PREFILL_PASSWORD = process.env.PREFILL_LOGIN_PASSWORD ?? "";

export function LoginForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState(PREFILL_EMAIL);
  const [password, setPassword] = useState(PREFILL_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.login(email, password);
      onSignedIn();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-24 flex w-full max-w-sm flex-col gap-4 rounded-xl border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold">In-inbox reviews</h1>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
        />
      </label>
      {PREFILL_PASSWORD && <p className="text-sm text-muted">Demo admin account, already filled in. Press Sign in.</p>}
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} autoFocus className="button">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
