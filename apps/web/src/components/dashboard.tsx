"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, type SendDetail as Detail, type SendSummary } from "@/lib/api";
import { LoginForm } from "./login-form";
import { SendDetail } from "./send-detail";
import { SendForm } from "./send-form";
import { SendList } from "./send-list";
import { SiteHeader } from "./site-header";

type Session = "checking" | "signed-out" | "signed-in";

export function Dashboard() {
  const [session, setSession] = useState<Session>("checking");
  const [sends, setSends] = useState<SendSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [live, setLive] = useState(false);
  const selectedRef = useRef<string | null>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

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
      // On phones and tablets the selected send replaces the list, so bring it into view.
      if (window.matchMedia("(max-width: 1023px)").matches) {
        requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({ block: "start" }));
      }
    },
    [refresh],
  );

  /** Back to the list; on phones and tablets the list and the selected send take turns. */
  const clear = useCallback(() => {
    selectedRef.current = null;
    setSelectedId(null);
    setDetail(null);
  }, []);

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
    <main className="mx-auto flex w-full max-w-[80rem] flex-1 flex-col gap-6 px-4 pt-4 pb-16 sm:px-6 lg:px-8">
      <SiteHeader current="dashboard">
        <span role="status" className="flex items-center gap-2 text-sm font-medium">
          <span aria-hidden="true" className={`size-2 rounded-full ${live ? "live-dot bg-accent" : "bg-line-strong"}`} />
          {live ? "Live" : "Reconnecting…"}
        </span>
        <button
          type="button"
          className="button-quiet"
          onClick={() => api.logout().finally(() => setSession("signed-out"))}
        >
          Sign out
        </button>
      </SiteHeader>

      <div className="grid gap-x-12 gap-y-4 pt-6 pb-2 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
        <h1 className="text-[2.5rem] leading-none font-normal tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]">
          Rated in the inbox. Counted once.
        </h1>
        <p className="max-w-[44ch] text-muted">
          Send a review email, rate it in your mail app and watch every request arrive as a raw event. Only the
          resolver turns raw events into a review.
        </p>
      </div>

      <SendForm onSent={(send) => select(send.id)} />

      <div ref={workspaceRef} className="grid scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <div className={`lg:sticky lg:top-4 ${selectedId ? "hidden lg:block" : ""}`}>
          <SendList sends={sends} selectedId={selectedId} onSelect={select} />
        </div>
        <div className={`flex min-w-0 flex-col gap-3 ${selectedId ? "" : "hidden lg:flex"}`}>
          {selectedId && (
            <button type="button" onClick={clear} className="button-quiet self-start lg:hidden">
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M10 3 5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              All sends
            </button>
          )}
          {/* Lines up with the list, whose heading sits above its panel. */}
          <div className="lg:pt-10">
            {detail ? (
              <SendDetail send={detail} />
            ) : (
              <p className="panel border-dashed p-5 text-muted">
                {selectedId ? "Loading…" : "Select a send to see its raw events, its resolved review and its email."}
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
