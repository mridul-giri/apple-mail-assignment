/**
 * What a request claims to be.
 * - open:    the ordinary open pixel (the control)
 * - star:    a star was tapped in the interactive email (evidence only)
 * - confirm: the confirm step in the interactive email (stars + tags)
 * - decoy:   a beacon in a CSS rule that can never match; only a scanner fetches it
 * - link:    a fallback star link was opened (evidence only)
 * - submit:  the hosted rating page was submitted (stars + tags)
 * - receipt: the second step of a confirm: the "Rating saved" image was fetched (evidence only)
 * - amp:     the address the AMP version's form is sent to; a valid submission is stored as a confirm
 * - probe:   reports what the mail client did, not what the shopper chose (evidence only)
 */
export type EventKind = "open" | "star" | "confirm" | "decoy" | "link" | "submit" | "probe" | "receipt" | "amp";

/**
 * What a probe reports.
 * - interactive: the capability switch revealed the interactive block
 * - tick:        the beacon whose response is shown as a visible image was fetched
 * - redirect-N:  caching test: answered with a redirect to a one-time address
 * - error-N:     caching test: answered with an error and no image
 * - focus:       written-review test: the text field was tapped
 * - typed:       written-review test: the text field is no longer empty
 * - form:        written-review test: the form around the text field was sent; the text is in the request's query
 * - amp:         the AMP version of the email was rendered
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
   * True when the shopper confirmed more than one choice inside the email and
   * no receipt was ever fetched. Apple Mail reuses an image it has loaded
   * before, so without the confirm redirect a return to an earlier choice
   * sends no request and the review may be one step behind.
   */
  changedInEmail: boolean;
}

export interface ProductView {
  id: string;
  name: string;
  imageUrl: string;
}
