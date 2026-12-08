import { describe, expect, it } from "vitest";
import { resolve, type ResolverEvent } from "./resolver";

const T0 = Date.parse("2026-12-06T10:00:00Z");
let nextId = 1;

function event(kind: string, value: string, atMs: number, extra: Partial<ResolverEvent> = {}): ResolverEvent {
  return { id: nextId++, receivedAt: new Date(T0 + atMs), kind, value, rejected: null, via: "direct", ...extra };
}

const verdictsOf = (events: ResolverEvent[]) => {
  const { verdicts } = resolve(events);
  return events.map((e) => verdicts.get(e.id));
};

describe("resolver", () => {
  it("has no review and status sent when there are no events", () => {
    expect(resolve([])).toMatchObject({ review: null, status: "sent" });
  });

  it("never turns opens, star taps, link opens, probes or receipts into a review", () => {
    const events = [
      event("open", "0", 0),
      event("star", "5", 1000),
      event("link", "5", 5000),
      event("probe", "interactive", 6000),
      event("probe", "tick", 9000),
      event("receipt", "5-0", 9500),
    ];
    const result = resolve(events);
    expect(result.review).toBeNull();
    expect(result.status).toBe("opened");
    expect(verdictsOf(events)).toEqual(events.map(() => "logged"));
  });

  it("creates the review from a page submit", () => {
    const submit = event("submit", "4-5", 9000);
    const result = resolve([event("link", "4", 0), submit]);
    expect(result.review).toEqual({
      stars: 4,
      tags: ["Fits true to size", "Great quality"],
      comment: null,
      source: "page",
      sourceEventId: submit.id,
      confirmedAt: submit.receivedAt,
    });
    expect(result.status).toBe("rated");
  });

  it("lets the latest confirmed choice win (3, then 5, then 3 again)", () => {
    const events = [event("confirm", "3-0", 0), event("confirm", "5-0", 10_000), event("confirm", "3-0", 20_000)];
    expect(resolve(events).review?.stars).toBe(3);
    expect(verdictsOf(events)).toEqual(["superseded", "superseded", "counted"]);
  });

  it("is idempotent: a repeated request leaves the review exactly as it was", () => {
    const first = event("confirm", "4-1", 0);
    const before = resolve([first]).review;
    const replays = [first, event("confirm", "4-1", 60_000), event("confirm", "4-1", 120_000)];
    expect(resolve(replays).review).toEqual(before);
    expect(verdictsOf(replays)).toEqual(["counted", "duplicate", "duplicate"]);
  });

  it("gives the same result whatever order the events are passed in", () => {
    const events = [event("confirm", "2-0", 0), event("submit", "5-2", 30_000), event("open", "0", 100)];
    expect(resolve([...events].reverse()).review).toEqual(resolve(events).review);
  });

  it("ignores rejected events", () => {
    const events = [event("confirm", "5-0", 0, { rejected: "expired" })];
    expect(resolve(events)).toMatchObject({ review: null, status: "sent" });
    expect(verdictsOf(events)).toEqual(["ignored_rejected"]);
  });

  it("drops beacons that arrive in a burst with the decoy", () => {
    const events = [
      event("open", "0", 0),
      event("star", "1", 300),
      event("decoy", "0", 400),
      event("confirm", "5-0", 500),
    ];
    expect(resolve(events).review).toBeNull();
    expect(verdictsOf(events)).toEqual(["logged", "ignored_decoy_burst", "logged", "ignored_decoy_burst"]);
  });

  it("still counts a real confirm made long after a decoy burst", () => {
    const events = [event("decoy", "0", 0), event("confirm", "1-0", 100), event("confirm", "4-0", 60_000)];
    expect(resolve(events).review?.stars).toBe(4);
  });

  it("drops conflicting confirms that arrive at the same moment", () => {
    const events = [event("confirm", "1-0", 0), event("confirm", "2-0", 200), event("confirm", "3-0", 400)];
    expect(resolve(events).review).toBeNull();
    expect(verdictsOf(events)).toEqual(["ignored_conflict", "ignored_conflict", "ignored_conflict"]);
  });

  it("does not treat a fast double fetch of the same confirm as a conflict", () => {
    const events = [event("confirm", "4-0", 0), event("confirm", "4-0", 150)];
    expect(resolve(events).review?.stars).toBe(4);
    expect(verdictsOf(events)).toEqual(["counted", "duplicate"]);
  });

  it("carries the written words of the winning choice, and treats new words as a change", () => {
    const events = [
      event("confirm", "4-0", 0, { comment: "Warm" }),
      event("confirm", "4-0", 10_000, { comment: "Warm and soft" }),
      event("confirm", "4-0", 20_000, { comment: "Warm and soft" }),
    ];
    expect(resolve(events).review).toMatchObject({ stars: 4, comment: "Warm and soft" });
    expect(verdictsOf(events)).toEqual(["superseded", "counted", "duplicate"]);
  });

  it("marks an open as proxy-only when Apple's proxy is the only evidence", () => {
    expect(resolve([event("open", "0", 0, { via: "apple_proxy" })]).openedByProxyOnly).toBe(true);
    expect(
      resolve([event("open", "0", 0, { via: "apple_proxy" }), event("link", "3", 5000)]).openedByProxyOnly,
    ).toBe(false);
  });
});
