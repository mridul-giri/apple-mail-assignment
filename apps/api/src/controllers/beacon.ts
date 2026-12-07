import type { Request, Response } from "express";
import { afterEvent, identify, recordEvent } from "../events/record";

/** The classic 43-byte transparent 1x1 GIF. */
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==", "base64");

/**
 * The same GIF made visible: its one pixel is opaque green. Sent only for the
 * "tick" probe, where the email shows the response to the shopper.
 */
const GREEN_PIXEL = Buffer.from(PIXEL);
GREEN_PIXEL.set([0x2e, 0x9e, 0x5b], 13); // palette entry 0
GREEN_PIXEL[22] = 0; // graphic control flags: no transparent colour

/**
 * GET /b/<token>.gif
 *
 * Verifies the token, stores the raw request, and answers with the same
 * transparent pixel whether or not the token was valid. The one exception is
 * the tick probe: a valid one that was stored gets the green pixel, so what the
 * email shows is proof that the request arrived. The cache headers ask proxies
 * and clients not to keep the image; the design does not rely on them obeying.
 */
export async function serveBeacon(req: Request<{ file: string }>, res: Response): Promise<void> {
  const token = req.params.file.replace(/\.gif$/, "");
  let sendId: string | null = null;
  let image = PIXEL;
  try {
    const who = await identify(token, ["open", "star", "confirm", "decoy", "probe"]);
    await recordEvent(req, who);
    sendId = who.send?.id ?? null;
    if (!who.rejected && who.payload?.kind === "probe" && who.payload.value === "tick") {
      image = GREEN_PIXEL;
    }
  } catch (error) {
    console.error("beacon failed", error);
  }

  res
    .status(200)
    .set({
      "Content-Type": "image/gif",
      "Content-Length": String(image.length),
      "Cache-Control": "no-store, private, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
    })
    .end(image);

  void afterEvent(sendId);
}
