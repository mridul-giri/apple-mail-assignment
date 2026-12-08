"use client";

import { useState } from "react";
import type { SendDetail as Detail } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { EmailPreview } from "./email-preview";
import { EventTable } from "./event-table";
import { EventTrail } from "./event-trail";
import { Stars } from "./stars";
import { StatusBadge } from "./status-badge";

type Tab = "evidence" | "email";
const TABS: { id: Tab; name: string }[] = [
  { id: "evidence", name: "Evidence" },
  { id: "email", name: "Email preview" },
];

function ResolvedReview({ send }: { send: Detail }) {
  const { review } = send;
  if (!review) {
    return (
      <p className="text-muted">
        {send.template === "experiment"
          ? "An experiment email has no confirm step, so it never produces a review."
          : "No review yet. Opens and link clicks alone never create one."}
      </p>
    );
  }
  return (
    <div className="rounded-[6px] bg-good-soft p-4">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars stars={review.stars} size={24} />
        <span className="text-2xl leading-none font-medium tracking-[-0.02em]">{review.stars} of 5</span>
      </p>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
        <dt className="text-muted">Tags</dt>
        <dd>{review.tags.length > 0 ? review.tags.join(", ") : "None"}</dd>
        {review.comment && (
          <>
            <dt className="text-muted">Written</dt>
            <dd>“{review.comment}”</dd>
          </>
        )}
        <dt className="text-muted">Confirmed</dt>
        <dd>
          {formatDateTime(review.confirmedAt)}, from the {review.source === "page" ? "hosted rating page" : "email"},
          raw event <span className="font-mono">#{review.sourceEventId}</span>
        </dd>
      </dl>
      {send.changedInEmail && (
        <p className="mt-3 max-w-[70ch] border-t border-good/25 pt-3 text-sm">
          The shopper changed this rating inside the email. Apple Mail reuses images it has already loaded, so if
          they went back to an earlier choice, that request never arrived and this review may be one step behind.
        </p>
      )}
    </div>
  );
}

export function SendDetail({ send }: { send: Detail }) {
  const [tab, setTab] = useState<Tab>("evidence");
  return (
    <section aria-label="Selected send" className="panel flex min-w-0 flex-col">
      <header className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h2 className="min-w-0 text-2xl leading-tight font-normal tracking-[-0.025em] break-words">
            {send.recipientEmail}
          </h2>
          <StatusBadge send={send} />
        </div>
        <p className="text-muted">
          {send.template === "experiment" ? "Experiment email" : send.product.name} ·{" "}
          <span className="font-mono text-sm">{send.orderId}</span> · sent {formatDateTime(send.createdAt)}
          {send.note && <span className="block">Note: {send.note}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/sends/${send.id}/evidence`} target="_blank" rel="noreferrer" className="button-quiet">
            Evidence as Markdown
          </a>
          <a href={`/api/sends/${send.id}/email`} target="_blank" rel="noreferrer" className="button-quiet">
            Email HTML
          </a>
        </div>
        {send.mailError && (
          <p role="alert" className="rounded-[4px] bg-bad-soft px-3 py-2 text-sm text-bad">
            {send.mailError} Open “Email HTML” to test the links by hand.
          </p>
        )}
      </header>

      <div role="tablist" aria-label="Send views" className="flex gap-6 border-y border-line px-4 sm:px-5">
        {TABS.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className="-mb-px min-h-12 cursor-pointer border-b-2 border-transparent font-medium text-muted transition-colors duration-150 hover:text-ink aria-selected:border-ink aria-selected:text-ink"
          >
            {name}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="p-4 sm:p-5">
        {tab === "email" ? (
          <EmailPreview send={send} />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h3 className="font-medium">Resolved review</h3>
              <ResolvedReview send={send} />
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="font-medium">
                Raw events <span className="font-mono text-sm font-normal text-muted">{send.events.length}</span>
              </h3>
              <EventTrail verdicts={send.verdictTrail} withKey />
              <p className="text-sm text-muted">The dots run oldest to newest. The list below starts with the newest.</p>
              <EventTable events={send.events} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
