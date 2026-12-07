import type { EventView, Verdict } from "@/lib/api";
import { formatTime } from "@/lib/format";

const VERDICT: Record<Verdict, { label: string; style: string }> = {
  counted: { label: "Counted: this is the review", style: "text-good font-semibold" },
  duplicate: { label: "Duplicate: same choice again", style: "text-muted" },
  superseded: { label: "Superseded by a later choice", style: "text-muted" },
  logged: { label: "Logged: evidence only", style: "text-muted" },
  ignored_rejected: { label: "Ignored: token rejected", style: "text-bad" },
  ignored_decoy_burst: { label: "Ignored: arrived with the decoy", style: "text-bad" },
  ignored_conflict: { label: "Ignored: conflicting confirms", style: "text-bad" },
};

/** Raw events, newest first, each with the resolver's verdict. */
export function EventTable({ events }: { events: EventView[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-muted">No requests received yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <th className="py-2 pr-3 font-medium">#</th>
            <th className="py-2 pr-3 font-medium">Received</th>
            <th className="py-2 pr-3 font-medium">Kind</th>
            <th className="py-2 pr-3 font-medium">Via</th>
            <th className="py-2 pr-3 font-medium">Verdict</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-line align-top">
              <td className="py-2 pr-3 font-mono text-muted">{event.id}</td>
              <td className="py-2 pr-3 font-mono whitespace-nowrap">{formatTime(event.receivedAt)}</td>
              <td className="py-2 pr-3">
                <span className="font-mono">
                  {event.kind ?? "?"}
                  {event.value && event.value !== "0" ? ` ${event.value}` : ""}
                </span>
                {event.rejected && <span className="block text-xs text-bad">{event.rejected}</span>}
              </td>
              <td className="py-2 pr-3 font-mono">{event.via}</td>
              <td className="py-2 pr-3">
                <span className={VERDICT[event.verdict].style}>{VERDICT[event.verdict].label}</span>
                <details className="mt-1 text-xs text-muted">
                  <summary className="cursor-pointer">Request</summary>
                  <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 font-mono break-all">
                    <dt>url</dt>
                    <dd>
                      {event.method} {event.url}
                    </dd>
                    <dt>ip</dt>
                    <dd>{event.ip}</dd>
                    <dt>ua</dt>
                    <dd>{event.userAgent || "(none)"}</dd>
                  </dl>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
