import type { Request, Response } from "express";
import { formatSelection, parseSelection, tagMask } from "@repo/core";
import { config } from "../config";
import { afterEvent, identify, recordEvent } from "../events/record";
import { reviewIs } from "../events/resolve";
import { ampFormSchema, ampQuerySchema } from "../schemas";

/**
 * The CORS rules of AMP for Email. The mail client (not the shopper's browser)
 * makes the request and names the email's sender; the answer must name the same
 * sender back or the client discards it. Version 2 uses one header pair;
 * version 1, still sent by some clients, uses Origin plus a query parameter.
 * Returns null when the request does not come from an email we sent.
 */
function corsHeaders(req: Request): Record<string, string> | null {
  const sender = req.get("AMP-Email-Sender");
  if (sender !== undefined) {
    return sender.toLowerCase() === config.mailFromAddress ? { "AMP-Email-Allow-Sender": sender } : null;
  }
  const origin = req.get("Origin");
  const query = ampQuerySchema.safeParse(req.query);
  if (origin && query.success && query.data.__amp_source_origin.toLowerCase() === config.mailFromAddress) {
    return {
      "Access-Control-Allow-Origin": origin,
      "AMP-Access-Control-Allow-Source-Origin": query.data.__amp_source_origin,
      "Access-Control-Expose-Headers": "AMP-Access-Control-Allow-Source-Origin",
    };
  }
  return null;
}

/**
 * POST /amp/<token>: the shopper pressed Submit in the AMP version of the email.
 *
 * The signed token proves which send this is for. The choice is stored as a raw
 * "confirm" event, with any written words beside it, and the resolver decides
 * the review, exactly as for the CSS version. The answer is JSON for the email's thank-you state, and says "saved"
 * only when the stored review is this choice. A mail client does not follow
 * redirects here, so there is no second step.
 */
export async function submitAmpRating(req: Request<{ token: string }>, res: Response): Promise<void> {
  const who = await identify(req.params.token, ["amp"]);
  const cors = corsHeaders(req);
  const form = ampFormSchema.safeParse(req.body ?? {});
  const rejected = who.rejected ?? (cors ? null : "bad_sender") ?? (form.success ? null : "bad_form");
  res.set({ "Cache-Control": "no-store, private, max-age=0", ...cors });

  if (rejected || !form.success) {
    await recordEvent(req, { ...who, rejected: rejected ?? "bad_form" });
    void afterEvent(who.send?.id ?? null);
    res.status(rejected === "bad_sender" ? 403 : 400).json({ saved: false });
    return;
  }

  const value = formatSelection(form.data.stars, tagMask(form.data.tags));
  await recordEvent(req, who, { kind: "confirm", value, comment: form.data.comment });
  await afterEvent(who.send!.id);

  const saved = await reviewIs(who.send!.id, value);
  res
    .status(saved ? 200 : 409)
    .json({ saved, stars: parseSelection(value)!.stars, commented: form.data.comment !== null });
}
