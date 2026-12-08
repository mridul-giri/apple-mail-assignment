import type { SendStatus, SendSummary } from "@/lib/api";

const STYLE: Record<SendStatus, string> = {
  not_sent: "bg-bad-soft text-bad",
  sent: "bg-wash text-muted",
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
    <span
      className={`inline-block rounded-[3px] px-1.5 py-0.5 text-[0.6875rem] leading-4 font-semibold tracking-[0.06em] whitespace-nowrap uppercase ${STYLE[send.status]}`}
    >
      {LABEL[send.status]}
      {send.openedByProxyOnly && " (proxy only)"}
    </span>
  );
}
