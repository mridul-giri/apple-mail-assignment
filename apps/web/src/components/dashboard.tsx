"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, type SendDetail as Detail, type SendSummary } from "@/lib/api";
import { LoginForm } from "./login-form";
import { SendDetail } from "./send-detail";
import { SendForm } from "./send-form";
import { SendList } from "./send-list";

type Session = "checking" | "signed-out" | "signed-in";

export function Dashboard() {
  const [session, setSession] = useState<Session>("checking");
  const [sends, setSends] = useState<SendSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [live, setLive] = useState(false);
  const selectedRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const id = selectedRef.current;
      const [list, selected] = await Promise.all([api.sends(), id ? api.send(id) : null]);
      setSends(list);
      // Ignore the answer if another send was selected while it was loading.
      if (selectedRef.current === id) setDetail(selected);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setSession("signed-out");
    }
  }, []);

  const select = useCallback(
    (id: string) => {
      selectedRef.current = id;
      setSelectedId(id);
      setDetail(null);
      void refresh();
    },
    [refresh],
  );

  useEffect(() => {
    api
      .session()
      .then(({ signedIn }) => setSession(signedIn ? "signed-in" : "signed-out"))
      .catch(() => setSession("signed-out"));
  }, []);

  // While signed in, the server pushes a "change" event for every new raw event
  // or send, and the lists are refetched. EventSource reconnects by itself.
  useEffect(() => {
    if (session !== "signed-in") return;
    const stream = new EventSource("/api/stream");
    stream.onopen = () => {
      setLive(true);
      void refresh();
    };
    stream.onerror = () => setLive(false);
    stream.addEventListener("change", () => void refresh());
    return () => stream.close();
  }, [session, refresh]);

  if (session === "checking") return null;
  if (session === "signed-out") return <LoginForm onSignedIn={() => setSession("signed-in")} />;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">In-inbox reviews</h1>
        <div className="flex items-center gap-4 text-sm">
          <span role="status" className={live ? "text-good" : "text-muted"}>
            {live ? "● Live" : "○ Reconnecting…"}
          </span>
          <button
            type="button"
            className="underline"
            onClick={() => api.logout().finally(() => setSession("signed-out"))}
          >
            Sign out
          </button>
        </div>
      </header>

      <SendForm onSent={(send) => select(send.id)} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start">
        <SendList sends={sends} selectedId={selectedId} onSelect={select} />
        {detail ? (
          <SendDetail send={detail} />
        ) : (
          <p className="rounded-xl border border-dashed border-line p-6 text-sm text-muted">
            {selectedId ? "Loading…" : "Select a send to see its raw events and resolved review."}
          </p>
        )}
      </div>
    </main>
  );
}
