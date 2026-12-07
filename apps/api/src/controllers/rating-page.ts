import type { Request, Response } from "express";
import { formatSelection, parseSelection, tagMask } from "@repo/core";
import { afterEvent, identify, recordEvent, type Identified } from "../events/record";
import { messagePage, ratingPage } from "../pages/rating-html";
import { ratingFormSchema } from "../schemas";

type TokenRequest = Request<{ token: string }>;

const NO_STORE = { "Cache-Control": "no-store, private, max-age=0" };

/** Explains why the link cannot be used. Returns true when it handled the response. */
function refuse(res: Response, who: Identified): boolean {
  if (!who.rejected) return false;
  if (who.rejected === "expired") {
    res.status(410).set(NO_STORE).send(messagePage("This link has expired", "Rating links work for 30 days after the email is sent."));
  } else {
    res.status(404).set(NO_STORE).send(messagePage("This link is not valid", "Please use the link from your email."));
  }
  return true;
}

/** Reads stars and tags from the submitted form as "stars-mask"; null when they are not valid. */
function readForm(body: unknown): string | null {
  const form = ratingFormSchema.safeParse(body ?? {});
  return form.success ? formatSelection(form.data.stars, tagMask(form.data.tags)) : null;
}

/**
 * GET /r/<token>: a fallback star link was opened.
 *
 * Logged as a raw "link" event and nothing more. Link scanners and security
 * tools follow links on their own, so opening the page never creates a review.
 */
export async function showRatingPage(req: TokenRequest, res: Response): Promise<void> {
  const who = await identify(req.params.token, ["link"]);
  await recordEvent(req, who);
  void afterEvent(who.send?.id ?? null);
  if (refuse(res, who)) return;

  res.set(NO_STORE).send(
    ratingPage({
      productName: who.send!.product.name,
      productImageUrl: who.send!.product.imageUrl,
      selection: { stars: Number(who.payload!.value), tags: [] },
      saved: false,
    }),
  );
}

/**
 * POST /r/<token>: the shopper pressed Submit.
 *
 * The signed link token proves which send this is for. The choice is stored as
 * a raw "submit" event; the resolver then decides the review.
 */
export async function submitRating(req: TokenRequest, res: Response): Promise<void> {
  const who = await identify(req.params.token, ["link"]);
  const value = who.rejected ? null : readForm(req.body);

  if (who.rejected || !value) {
    await recordEvent(req, { ...who, rejected: who.rejected ?? "bad_form" });
    void afterEvent(who.send?.id ?? null);
    if (refuse(res, who)) return;
    res.status(400).set(NO_STORE).send(messagePage("Please choose a rating", "Go back and pick 1 to 5 stars."));
    return;
  }

  await recordEvent(req, who, { kind: "submit", value });
  await afterEvent(who.send!.id);

  res.set(NO_STORE).send(
    ratingPage({
      productName: who.send!.product.name,
      productImageUrl: who.send!.product.imageUrl,
      selection: parseSelection(value)!,
      saved: true,
    }),
  );
}
