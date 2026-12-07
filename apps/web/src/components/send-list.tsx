import type { SendSummary } from "@/lib/api";
import { formatDateTime, starsText } from "@/lib/format";
import { StatusBadge } from "./status-badge";

interface Props {
  sends: SendSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SendList({ sends, selectedId, onSelect }: Props) {
  if (sends.length === 0) {
    return <p className="rounded-xl border border-dashed border-line p-6 text-sm text-muted">No sends yet. Send the first email above.</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {sends.map((send) => (
        <li key={send.id}>
          <button
            type="button"
            onClick={() => onSelect(send.id)}
            aria-current={send.id === selectedId}
            className="flex w-full flex-col gap-1 rounded-xl border border-line bg-surface p-3 text-left hover:border-ink aria-[current=true]:border-ink aria-[current=true]:ring-1 aria-[current=true]:ring-ink"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">{send.recipientEmail}</span>
              <StatusBadge send={send} />
            </span>
            <span className="text-sm text-muted">
              {send.template === "experiment" ? "Experiment" : send.product.name} · {formatDateTime(send.createdAt)}
            </span>
            {send.note && <span className="text-sm text-muted">Note: {send.note}</span>}
            <span className="flex items-center justify-between gap-2 text-sm">
              <span className="text-star" aria-label={send.review ? `${send.review.stars} stars` : undefined}>
                {send.review ? starsText(send.review.stars) : ""}
              </span>
              <span className="text-muted">
                {send.eventCount} event{send.eventCount === 1 ? "" : "s"}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
