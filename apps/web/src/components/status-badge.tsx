import type { SendStatus, SendSummary } from "@/lib/api";

const STYLE: Record<SendStatus, string> = {
  not_sent: "bg-bad-soft text-bad",
  sent: "bg-neutral-soft text-muted",
  opened: "bg-info-soft text-info",
  rated: "bg-good-soft text-good",
};

const LABEL: Record<SendStatus, string> = {
  not_sent: "Not sent",
  sent: "Sent",
  opened: "Opened",
  rated: "Rated",
};

export function StatusBadge({ send }: { send: Pick<SendSummary, "status" | "openedByProxyOnly"> }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${STYLE[send.status]}`}>
      {LABEL[send.status]}
      {send.openedByProxyOnly && " (proxy only)"}
    </span>
  );
}
