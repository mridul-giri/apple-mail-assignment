import { Fragment } from "react";
// The subpath keeps the token code (node:crypto) out of the browser bundle.
import { parseSelection } from "@repo/core/selection";
import type { EventView } from "@/lib/api";
import { formatTime } from "@/lib/format";
import { TONES, VERDICT } from "@/lib/verdicts";

const kindText = (event: EventView) =>
  `${event.kind ?? "?"}${event.value && event.value !== "0" ? ` ${event.value}` : ""}`;

/** A confirm or submit value such as "4-5", said in words. */
function chosen(event: EventView): string | null {
  const selection = event.value ? parseSelection(event.value) : null;
  if (!selection) return null;
  const stars = `${selection.stars} star${selection.stars === 1 ? "" : "s"}`;
  return selection.tags.length > 0 ? `${stars}, ${selection.tags.join(", ")}` : `${stars}, no tags`;
}

function VerdictText({ event }: { event: EventView }) {
  const verdict = VERDICT[event.verdict];
  const tone = TONES[verdict.tone];
  return (
    <span className="flex items-baseline gap-2">
      <span aria-hidden="true" className={`size-2.5 shrink-0 translate-y-px rounded-full ${tone.dot}`} />
      <span className={tone.text}>{verdict.label}</span>
    </span>
  );
}

/** The request behind a raw event: always shown, so nothing opens, closes or moves. */
function RequestLines({ event }: { event: EventView }) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-[6px] bg-wash px-3 py-2.5 font-mono text-[0.8125rem] break-all">
      <dt className="text-muted">url</dt>
      <dd>
        {event.method} {event.url}
      </dd>
      <dt className="text-muted">ip</dt>
      <dd>{event.ip}</dd>
      <dt className="text-muted">ua</dt>
      <dd>{event.userAgent || "(none)"}</dd>
    </dl>
  );
}

export function EventTable({ events }: { events: EventView[] }) {
  if (events.length === 0) {
    return <p className="text-muted">No requests received yet. They appear here the moment they arrive.</p>;
  }
  return (
    <>
      <ul className="flex flex-col divide-y divide-line border-y border-line sm:hidden">
        {events.map((event) => (
          <li key={event.id} className="py-3">
            <VerdictText event={event} />
            <p className="mt-1 font-mono text-sm">
              <span className="text-muted">#{event.id}</span> {formatTime(event.receivedAt)}
            </p>
            <p className="font-mono text-sm">
              {kindText(event)} <span className="text-muted">via</span> {event.via}
            </p>
            {chosen(event) && <p className="text-sm text-muted">{chosen(event)}</p>}
            {event.rejected && <p className="text-sm text-bad">{event.rejected}</p>}
            <div className="mt-2">
              <RequestLines event={event} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        {/* Fixed columns, so no row's content can resize another column. */}
        <table className="w-full min-w-[40rem] table-fixed border-collapse text-left text-sm">
          <colgroup>
            <col className="w-14" />
            <col className="w-32" />
            <col className="w-40" />
            <col className="w-28" />
            <col />
          </colgroup>
          <thead>
            <tr className="border-b border-line-strong text-[0.8125rem] text-muted">
              <th className="py-2 pr-4 font-medium">#</th>
              <th className="py-2 pr-4 font-medium">Received</th>
              <th className="py-2 pr-4 font-medium">Kind</th>
              <th className="py-2 pr-4 font-medium">Via</th>
              <th className="py-2 font-medium">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <Fragment key={event.id}>
                <tr className="align-top">
                  <td className="pt-2.5 pr-4 font-mono text-muted">{event.id}</td>
                  <td className="pt-2.5 pr-4 font-mono whitespace-nowrap">{formatTime(event.receivedAt)}</td>
                  <td className="pt-2.5 pr-4">
                    <span className="font-mono">{kindText(event)}</span>
                    {chosen(event) && <span className="block text-[0.8125rem] text-muted">{chosen(event)}</span>}
                    {event.rejected && <span className="block text-[0.8125rem] text-bad">{event.rejected}</span>}
                  </td>
                  <td className="pt-2.5 pr-4 font-mono">{event.via}</td>
                  <td className="pt-2.5">
                    <VerdictText event={event} />
                  </td>
                </tr>
                <tr className="border-b border-line">
                  <td />
                  <td colSpan={4} className="pt-2 pb-3.5">
                    <RequestLines event={event} />
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
