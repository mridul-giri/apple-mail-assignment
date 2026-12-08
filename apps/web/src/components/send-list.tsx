import type { SendSummary } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { EventTrail } from "./event-trail";
import { Stars } from "./stars";
import { StatusBadge } from "./status-badge";

interface Props {
  sends: SendSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SendList({ sends, selectedId, onSelect }: Props) {
  return (
    <section aria-labelledby="sends-title" className="flex flex-col gap-3">
      <h2 id="sends-title" className="flex items-baseline justify-between text-lg font-medium tracking-[-0.01em]">
        Sends <span className="font-mono text-sm font-normal text-muted">{sends.length}</span>
      </h2>
      {sends.length === 0 ? (
        <p className="panel border-dashed p-5 text-muted">No sends yet. Send the first email with the form above.</p>
      ) : (
        <ul className="panel divide-y divide-line overflow-hidden lg:max-h-[calc(100dvh-4.5rem)] lg:overflow-y-auto">
          {sends.map((send) => (
            <li key={send.id}>
              <button
                type="button"
                onClick={() => onSelect(send.id)}
                aria-current={send.id === selectedId}
                className="flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition-colors duration-150 hover:bg-page focus-visible:outline-offset-[-2px] aria-[current=true]:bg-wash"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium">{send.recipientEmail}</span>
                  <StatusBadge send={send} />
                </span>
                <span className="text-sm text-muted">
                  {send.template === "experiment" ? "Experiment" : send.product.name} · {formatDateTime(send.createdAt)}
                </span>
                {send.note && <span className="text-sm text-muted">Note: {send.note}</span>}
                {send.review && <Stars stars={send.review.stars} />}
                <span className="flex min-h-5 items-center justify-between gap-3 text-sm">
                  <EventTrail verdicts={send.verdictTrail} />
                  <span className="shrink-0 font-mono text-muted">
                    {send.eventCount} event{send.eventCount === 1 ? "" : "s"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
