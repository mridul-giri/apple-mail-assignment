/**
 * What a request claims to be. Only confirm and submit can become a review.
 * open: the open pixel (the control). star: a star tap. confirm: Submit in the email (stars + tags).
 * decoy: a beacon no tap can load. link: a fallback star link. submit: the hosted rating page form.
 * receipt: the second step of a confirm. amp: the AMP form's address, stored as a confirm.
 * probe: what the mail client did, not what the shopper chose.
 */
export type EventKind = "open" | "star" | "confirm" | "decoy" | "link" | "submit" | "probe" | "receipt" | "amp";

/**
 * What a probe reports: the version shown (interactive, amp), the receipt image (tick),
 * the caching tests (redirect-N, error-N) and the written-review tests (focus, typed, form).
 */
export const PROBES = [
  "interactive",
  "tick",
  "redirect-1",
  "redirect-2",
  "error-1",
  "error-2",
  "focus",
  "typed",
  "form",
  "amp",
] as const;
export type Probe = (typeof PROBES)[number];

/** Which email a send carries. An experiment send has no confirm beacons, so it never gets a review. */
export const SEND_TEMPLATES = ["review", "experiment"] as const;
export type SendTemplate = (typeof SEND_TEMPLATES)[number];

/** Kinds that can appear in a signed URL. A submit is a form POST; a receipt reuses the confirm's token. */
export type TokenKind = Exclude<EventKind, "submit" | "receipt">;

export type Via = "apple_proxy" | "google_proxy" | "direct" | "unknown";

export type Verdict =
  | "counted" // this event is the review
  | "duplicate" // repeats the counted choice; changes nothing
  | "superseded" // a later choice replaced it
  | "logged" // evidence only; this kind never creates a review
  | "ignored_rejected" // bad, unknown or expired token
  | "ignored_decoy_burst" // arrived together with the decoy: a scanner, not a tap
  | "ignored_conflict"; // different confirms at the same moment: not a human

export type SendStatus = "not_sent" | "sent" | "opened" | "rated";

export interface ReviewView {
  stars: number;
  tags: string[];
  /** Words the shopper typed, or null. Shopper-written text: always escape it. */
  comment: string | null;
  source: "email" | "page";
  sourceEventId: number;
  confirmedAt: string;
}

export interface SendSummary {
  id: string;
  recipientEmail: string;
  orderId: string;
  note: string | null;
  template: SendTemplate;
  product: { id: string; name: string };
  createdAt: string;
  status: SendStatus;
  /** True when every sign of an open came through Apple's proxy, which may fetch without a human. */
  openedByProxyOnly: boolean;
  mailError: string | null;
  eventCount: number;
  /** One verdict per raw event, oldest first: what the dashboard draws as the event trail. */
  verdictTrail: Verdict[];
  review: ReviewView | null;
}

export interface EventView {
  id: number;
  receivedAt: string;
  kind: string | null;
  value: string | null;
  rejected: string | null;
  verdict: Verdict;
  via: string;
  method: string;
  url: string;
  ip: string;
  userAgent: string;
}

export interface SendDetail extends SendSummary {
  events: EventView[];
  /**
   * True when more than one choice was confirmed in the email and no receipt was fetched:
   * Apple Mail's image cache may have left the review one step behind.
   */
  changedInEmail: boolean;
}

export interface ProductView {
  id: string;
  name: string;
  imageUrl: string;
}
