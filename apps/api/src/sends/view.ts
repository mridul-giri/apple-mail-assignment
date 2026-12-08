import { resolve, type EventView, type ReviewView, type SendDetail, type SendSummary } from "@repo/core";
import type { Prisma } from "@repo/db";

export type SendRow = Prisma.SendModel & {
  product: Prisma.ProductModel;
  events: Prisma.RawEventModel[];
  review: Prisma.ReviewModel | null;
};

function reviewView(review: Prisma.ReviewModel | null): ReviewView | null {
  if (!review) return null;
  return {
    stars: review.stars,
    tags: review.tags,
    comment: review.comment,
    source: review.source === "page" ? "page" : "email",
    sourceEventId: review.sourceEventId,
    confirmedAt: review.confirmedAt.toISOString(),
  };
}

/**
 * Shapes a send for the dashboard. The review shown is the stored row; status
 * and per-event verdicts come from running the resolver over the raw events.
 */
export function toSummary(send: SendRow): SendSummary {
  const { status, openedByProxyOnly, verdicts } = resolve(send.events);
  const oldestFirst = [...send.events].sort(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime() || a.id - b.id,
  );
  return {
    id: send.id,
    recipientEmail: send.recipientEmail,
    orderId: send.orderId,
    note: send.note,
    template: send.template === "experiment" ? "experiment" : "review",
    product: { id: send.product.id, name: send.product.name },
    createdAt: send.createdAt.toISOString(),
    status: status === "sent" && !send.providerId ? "not_sent" : status,
    openedByProxyOnly,
    mailError: send.mailError,
    eventCount: send.events.length,
    verdictTrail: oldestFirst.map((event) => verdicts.get(event.id) ?? "logged"),
    review: reviewView(send.review),
  };
}

export function toDetail(send: SendRow): SendDetail {
  const { verdicts } = resolve(send.events);
  const events: EventView[] = [...send.events]
    .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime() || b.id - a.id)
    .map((event) => ({
      id: event.id,
      receivedAt: event.receivedAt.toISOString(),
      kind: event.kind,
      value: event.value,
      rejected: event.rejected,
      verdict: verdicts.get(event.id) ?? "logged",
      via: event.via,
      method: event.method,
      url: event.url,
      ip: event.ip,
      userAgent: event.userAgent,
    }));
  // Only sends from before the confirm redirect (D84) have this risk; since then every confirm
  // beacon is followed by a receipt. A confirm from the AMP form is a POST and is never cached.
  const changedInEmail =
    events.some((event) => event.kind === "confirm" && event.verdict === "superseded" && event.method === "GET") &&
    !events.some((event) => event.kind === "receipt");
  return { ...toSummary(send), events, changedInEmail };
}
