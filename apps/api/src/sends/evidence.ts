import type { SendDetail } from "@repo/core";

const cell = (text: string | null) => (text ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ");

/**
 * A send's raw events as a Markdown document, oldest first, for the write-up.
 * Produced from the stored rows, so a log excerpt is never copied by hand.
 * The recipient's address is left out.
 */
export function evidenceMarkdown(send: SendDetail): string {
  const review = send.review
    ? `${send.review.stars} of 5, tags: ${send.review.tags.join(", ") || "none"}, from the ${
        send.review.source === "page" ? "hosted page" : "email"
      }, raw event #${send.review.sourceEventId}, confirmed ${send.review.confirmedAt}`
    : "none";
  const rows = [...send.events]
    .reverse()
    .map((event) =>
      [
        event.id,
        event.receivedAt,
        `${event.kind ?? "?"} ${event.value ?? ""}`.trim(),
        event.via,
        event.rejected ? `${event.verdict} (${event.rejected})` : event.verdict,
        event.ip,
        event.userAgent,
        `${event.method} ${event.url}`,
      ]
        .map((value) => cell(String(value)))
        .join(" | "),
    );

  return [
    `# ${send.orderId}: ${send.note ?? "no test note"}`,
    "",
    `- Email: ${send.template === "experiment" ? "experiment" : `review (${send.product.name})`}`,
    `- Sent: ${send.createdAt}`,
    `- Status: ${send.status}`,
    `- Resolved review: ${review}`,
    "",
    "Times are UTC.",
    "",
    "| # | Received | Event | Via | Verdict | IP | User agent | Request |",
    "|---|---|---|---|---|---|---|---|",
    ...rows.map((row) => `| ${row} |`),
    "",
  ].join("\n");
}
