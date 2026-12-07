import { parseSelection, resolve } from "@repo/core";
import { prisma } from "@repo/db";

/**
 * Recomputes one send's review from all of its raw events and stores it.
 *
 * The advisory lock makes two requests for the same send resolve one after the
 * other, so a slower, older computation can never overwrite a newer one.
 * The review row is only written when the winning event changed.
 */
export async function resolveSend(sendId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM (SELECT pg_advisory_xact_lock(hashtext(${sendId}))) AS lock`;

    const events = await tx.rawEvent.findMany({ where: { sendId } });
    const { review } = resolve(events);
    const existing = await tx.review.findUnique({ where: { sendId } });

    if (!review) {
      if (existing) await tx.review.delete({ where: { sendId } });
      return;
    }
    if (existing?.sourceEventId === review.sourceEventId) return;

    await tx.review.upsert({
      where: { sendId },
      create: { sendId, ...review },
      update: review,
    });
  });
}

/** True when the send's stored review is exactly this "stars-mask" choice. */
export async function reviewIs(sendId: string, value: string): Promise<boolean> {
  const choice = parseSelection(value);
  const review = await prisma.review.findUnique({ where: { sendId } });
  return (
    choice !== null &&
    review !== null &&
    review.stars === choice.stars &&
    review.tags.join("|") === choice.tags.join("|")
  );
}
