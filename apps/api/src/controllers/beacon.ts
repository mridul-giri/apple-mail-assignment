import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Request, Response } from "express";
import { afterEvent, identify, recordEvent } from "../events/record";
import { reviewIs } from "../events/resolve";

interface Image {
  type: string;
  body: Buffer;
}

/** The classic 43-byte transparent 1x1 GIF. */
const PIXEL: Image = {
  type: "image/gif",
  body: Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==", "base64"),
};

/**
 * The same GIF made visible: its one pixel is opaque green. Sent only for the
 * "tick" probe of the experiment email.
 */
const GREEN_PIXEL: Image = { type: "image/gif", body: Buffer.from(PIXEL.body) };
GREEN_PIXEL.body.set([0x2e, 0x9e, 0x5b], 13); // palette entry 0
GREEN_PIXEL.body[22] = 0; // graphic control flags: no transparent colour

/** "Rating saved", 560x88, shown in the email's thank-you state at half size. */
const SAVED: Image = {
  type: "image/png",
  body: readFileSync(new URL("../assets/saved.png", import.meta.url)),
};

/** What the browser shows when the experiment email's form is sent. The typed text is in the stored request, never echoed. */
const FORM_RECEIVED =
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Form received</title><p style="font-family:sans-serif;margin:24px;">The server received the form. You can close this page and go back to your email.</p>';

const NO_STORE = { "Cache-Control": "no-store, private, max-age=0", Pragma: "no-cache", Expires: "0" };

/**
 * GET /b/<token>.gif
 *
 * Verifies the token, stores the raw request, and answers with the same
 * transparent pixel whether or not the token was valid.
 *
 * A confirm is answered in two steps, because Apple Mail keeps every image it
 * has loaded and never asks for that address again, whatever the cache headers
 * say. A redirect is the one answer it does ask for again after the email is
 * reopened (experiment send ORD-679207). So:
 *
 *  1. the confirm request is stored and resolved, then redirected to the same
 *     address with a one-time `?n=`;
 *  2. that second request is stored as a "receipt" event and gets the "Rating
 *     saved" image, but only if the stored review is exactly this choice.
 *
 * The experiment email's probes get their own answers: "tick" a green pixel,
 * "redirect-N" the same redirect, "error-N" an error with no image, "form" a
 * short page, because a sent form opens in a browser.
 */
export async function serveBeacon(req: Request<{ file: string }>, res: Response): Promise<void> {
  const token = req.params.file.replace(/\.gif$/, "");
  const followUp = req.query.n !== undefined;
  const redirect = () => res.redirect(302, `${req.path}?n=${randomBytes(6).toString("base64url")}`);
  let sendId: string | null = null;
  let image = PIXEL;
  try {
    const who = await identify(token, ["open", "star", "confirm", "decoy", "probe"]);
    const valid = !who.rejected && who.payload !== null && who.send !== null;
    const kind = who.payload?.kind;
    const value = who.payload?.value ?? "";
    sendId = who.send?.id ?? null;

    const isReceipt = valid && kind === "confirm" && followUp;
    await recordEvent(req, who, isReceipt ? { kind: "receipt", value } : undefined);

    if (valid && sendId && kind === "confirm") {
      if (!followUp) {
        await afterEvent(sendId);
        redirect();
        return;
      }
      if (await reviewIs(sendId, value)) image = SAVED;
    }
    if (valid && kind === "probe") {
      if (value === "tick") image = GREEN_PIXEL;
      if (value === "form") {
        res.status(200).set(NO_STORE).type("html").send(FORM_RECEIVED);
        void afterEvent(sendId);
        return;
      }
      if (value.startsWith("error-")) {
        res.status(503).set(NO_STORE).end();
        void afterEvent(sendId);
        return;
      }
      if (value.startsWith("redirect-") && !followUp) {
        redirect();
        void afterEvent(sendId);
        return;
      }
    }
  } catch (error) {
    console.error("beacon failed", error);
  }

  res
    .status(200)
    .set({ ...NO_STORE, "Content-Type": image.type, "Content-Length": String(image.body.length) })
    .end(image.body);

  void afterEvent(sendId);
}
