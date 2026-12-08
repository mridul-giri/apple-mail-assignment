import type { SendDetail as Detail } from "@/lib/api";
import { formatDateTime, starsText } from "@/lib/format";
import { EventTable } from "./event-table";
import { StatusBadge } from "./status-badge";

export function SendDetail({ send }: { send: Detail }) {
  const { review } = send;
  return (
    <section aria-label="Selected send" className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{send.recipientEmail}</h2>
          <p className="text-sm text-muted">
            {send.template === "experiment" ? "Experiment email" : send.product.name} · {send.orderId} · sent {formatDateTime(send.createdAt)}
          </p>
          {send.note && <p className="text-sm text-muted">Note: {send.note}</p>}
        </div>
        <div className="flex items-center gap-3">
          <a href={`/api/sends/${send.id}/evidence`} target="_blank" rel="noreferrer" className="text-sm underline">
            Evidence (Markdown)
          </a>
          <a href={`/api/sends/${send.id}/email`} target="_blank" rel="noreferrer" className="text-sm underline">
            View email HTML
          </a>
          <StatusBadge send={send} />
        </div>
      </header>

      {send.mailError && (
        <p role="alert" className="rounded-lg bg-bad-soft p-3 text-sm text-bad">
          {send.mailError} Open “View email HTML” to test the links by hand.
        </p>
      )}

      <div>
        <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Resolved review</h3>
        {review ? (
          <div className="rounded-lg bg-good-soft p-3">
            <p className="text-lg">
              <span className="text-star" aria-hidden="true">
                {starsText(review.stars)}
              </span>{" "}
              <span className="font-semibold">{review.stars} of 5</span>
            </p>
            <p className="text-sm">Tags: {review.tags.length > 0 ? review.tags.join(", ") : "none"}</p>
            {review.comment && <p className="text-sm">Written: “{review.comment}”</p>}
            <p className="text-sm text-muted">
              Confirmed {formatDateTime(review.confirmedAt)} from the {review.source === "page" ? "hosted page" : "email"},
              raw event #{review.sourceEventId}
            </p>
            {send.changedInEmail && (
              <p className="mt-2 text-sm">
                The shopper changed this rating inside the email. Apple Mail reuses images it has already loaded, so
                if they went back to an earlier choice, that request never arrived and this review may be one step
                behind.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">
            {send.template === "experiment"
              ? "An experiment email has no confirm step, so it never produces a review."
              : "No review yet. Opens and link clicks alone never create one."}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">
          Raw events ({send.events.length})
        </h3>
        <EventTable events={send.events} />
      </div>
    </section>
  );
}
