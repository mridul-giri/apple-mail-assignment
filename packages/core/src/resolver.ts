import { parseSelection } from "./selection";
import type { SendStatus, Verdict } from "./types";

/**
 * The resolver: a pure function from a send's raw events to its review, recomputed from all events every time.
 *  1. Rejected events (bad, unknown or expired token) never count.
 *  2. A beacon within the burst window of a decoy is a scanner, not a tap.
 *  3. Confirms with different values inside the burst window are all dropped.
 *  4. Of the confirms and submits left, the latest choice wins; repeats of it are duplicates.
 */
export const BURST_WINDOW_MS = 2000;

export interface ResolverEvent {
  id: number;
  receivedAt: Date;
  kind: string | null;
  value: string | null;
  rejected: string | null;
  via: string;
  /** Words typed with the choice, when the form had a text field. */
  comment?: string | null;
}

export interface ResolvedReview {
  stars: number;
  tags: string[];
  comment: string | null;
  source: "email" | "page";
  sourceEventId: number;
  confirmedAt: Date;
}

export interface Resolution {
  review: ResolvedReview | null;
  verdicts: Map<number, Verdict>;
  /** Derived from events only; the caller adds "not_sent". */
  status: Exclude<SendStatus, "not_sent">;
  openedByProxyOnly: boolean;
}

const near = (a: ResolverEvent, b: ResolverEvent) =>
  Math.abs(a.receivedAt.getTime() - b.receivedAt.getTime()) <= BURST_WINDOW_MS;

export function resolve(input: ResolverEvent[]): Resolution {
  const events = [...input].sort(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime() || a.id - b.id,
  );
  const verdicts = new Map<number, Verdict>();

  // Rule 1
  const accepted = events.filter((event) => {
    if (event.rejected) verdicts.set(event.id, "ignored_rejected");
    return !event.rejected;
  });

  // Rule 2
  const decoys = accepted.filter((event) => event.kind === "decoy");
  const afterDecoy = accepted.filter((event) => {
    const isBeacon = event.kind === "star" || event.kind === "confirm";
    const inBurst = isBeacon && decoys.some((decoy) => near(decoy, event));
    if (inBurst) verdicts.set(event.id, "ignored_decoy_burst");
    return !inBurst;
  });

  // Rule 3
  const confirms = afterDecoy.filter((event) => event.kind === "confirm");
  const conflicting = new Set(
    confirms
      .filter((a) => confirms.some((b) => b.value !== a.value && near(a, b)))
      .map((event) => event.id),
  );
  for (const id of conflicting) verdicts.set(id, "ignored_conflict");

  // Rule 4
  const choices = afterDecoy.filter(
    (event) =>
      (event.kind === "confirm" || event.kind === "submit") &&
      !conflicting.has(event.id) &&
      parseSelection(event.value ?? "") !== null,
  );
  const review = pickWinner(choices, verdicts);

  for (const event of events) {
    if (!verdicts.has(event.id)) verdicts.set(event.id, "logged");
  }

  // Any accepted request other than a decoy shows the email was loaded somewhere.
  const openEvidence = accepted.filter((event) => event.kind !== "decoy");
  const status = review ? "rated" : openEvidence.length > 0 ? "opened" : "sent";
  const openedByProxyOnly =
    status === "opened" && openEvidence.every((event) => event.via === "apple_proxy");

  return { review, verdicts, status, openedByProxyOnly };
}

const same = (a: ResolverEvent, b: ResolverEvent) =>
  a.value === b.value && (a.comment ?? "") === (b.comment ?? "");

function toReview(winner: ResolverEvent): ResolvedReview {
  return {
    ...parseSelection(winner.value!)!,
    comment: winner.comment || null,
    source: winner.kind === "submit" ? "page" : "email",
    sourceEventId: winner.id,
    confirmedAt: winner.receivedAt,
  };
}

/**
 * The latest choice wins. In a run of the same choice (stars, tags and words) at the end,
 * the first is the review, so a repeated request changes nothing.
 */
function pickWinner(
  choices: ResolverEvent[],
  verdicts: Map<number, Verdict>,
): ResolvedReview | null {
  const last = choices.at(-1);
  if (!last) return null;

  let winnerIndex = choices.length - 1;
  while (winnerIndex > 0 && same(choices[winnerIndex - 1]!, last)) winnerIndex--;

  choices.forEach((event, index) => {
    if (index < winnerIndex) verdicts.set(event.id, "superseded");
    else if (index === winnerIndex) verdicts.set(event.id, "counted");
    else verdicts.set(event.id, "duplicate");
  });

  return toReview(choices[winnerIndex]!);
}
