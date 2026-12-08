"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { SiteHeader } from "./site-header";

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
    <main className="mx-auto flex w-full max-w-[80rem] flex-1 flex-col px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <SiteHeader current="dashboard" />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 py-10">
        <form onSubmit={submit} className="panel flex flex-col gap-4 p-5 sm:p-6">
          <h1 className="text-3xl leading-none font-normal tracking-[-0.03em]">Sign in</h1>
          <label className="label-text flex flex-col gap-1.5">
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
          <label className="label-text flex flex-col gap-1.5">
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
            <p role="alert" className="rounded-[4px] bg-bad-soft px-3 py-2 text-sm text-bad">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} autoFocus className="button">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="text-sm text-muted">
          New here? The <Link href="/docs" className="font-medium text-ink underline underline-offset-4">docs</Link> explain how it works. They need no sign-in.
        </p>
      </div>
    </main>
  );
}
