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

const NO_STORE = { "Cache-Control": "no-store, private, max-age=0", Pragma: "no-cache", Expires: "0" };

/**
 * GET /b/<token>.gif
 *
 * Verifies the token, stores the raw request, and answers with the same
 * transparent pixel whether or not the token was valid. Two answers differ,
 * because the email shows them to the shopper as proof of arrival:
 *
 *  - a confirm gets the "Rating saved" image, and only after the resolver ran
 *    and the stored review is exactly this choice;
 *  - the experiment's tick probe gets a green pixel once it is stored.
 *
 * The cache headers ask proxies and clients not to keep the image; the design
 * does not rely on them obeying. Apple Mail does not obey (see PLAN.md), so the
 * experiment email carries two probes that test other ways to be asked again:
 * "redirect-N" is sent on to a one-time address, "error-N" gets no image.
 */
export async function serveBeacon(req: Request<{ file: string }>, res: Response): Promise<void> {
  const token = req.params.file.replace(/\.gif$/, "");
  let sendId: string | null = null;
  let image = PIXEL;
  let resolved = false;
  try {
    const who = await identify(token, ["open", "star", "confirm", "decoy", "probe"]);
    await recordEvent(req, who);
    sendId = who.send?.id ?? null;

    if (!who.rejected && who.payload && sendId) {
      const { kind, value } = who.payload;
      if (kind === "probe" && value === "tick") image = GREEN_PIXEL;
      if (kind === "probe" && value.startsWith("error-")) {
        res.status(503).set(NO_STORE).end();
        void afterEvent(sendId);
        return;
      }
      if (kind === "probe" && value.startsWith("redirect-") && req.query.n === undefined) {
        res.redirect(302, `${req.path}?n=${randomBytes(6).toString("base64url")}`);
        void afterEvent(sendId);
        return;
      }
      if (kind === "confirm") {
        await afterEvent(sendId);
        resolved = true;
        if (await reviewIs(sendId, value)) image = SAVED;
      }
    }
  } catch (error) {
    console.error("beacon failed", error);
  }

  res
    .status(200)
    .set({ ...NO_STORE, "Content-Type": image.type, "Content-Length": String(image.body.length) })
    .end(image.body);

  if (!resolved) void afterEvent(sendId);
}
