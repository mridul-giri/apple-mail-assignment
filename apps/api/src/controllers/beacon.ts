import type { Request, Response } from "express";
import { afterEvent, identify, recordEvent } from "../events/record";

/** The classic 43-byte transparent 1x1 GIF. */
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==", "base64");

/**
 * GET /b/<token>.gif
 *
 * Verifies the token, stores the raw request, and always answers with the same
 * pixel, so the response never reveals whether a token was valid. The cache
 * headers ask proxies and clients not to keep it; the design does not rely on
 * them obeying.
 */
export async function serveBeacon(req: Request<{ file: string }>, res: Response): Promise<void> {
  const token = req.params.file.replace(/\.gif$/, "");
  let sendId: string | null = null;
  try {
    const who = await identify(token, ["open", "star", "confirm", "decoy"]);
    await recordEvent(req, who);
    sendId = who.send?.id ?? null;
  } catch (error) {
    console.error("beacon failed", error);
  }

  res
    .status(200)
    .set({
      "Content-Type": "image/gif",
      "Content-Length": String(PIXEL.length),
      "Cache-Control": "no-store, private, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
    })
    .end(PIXEL);

  void afterEvent(sendId);
}
