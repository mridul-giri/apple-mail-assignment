import { buildReviewEmail, MAX_STARS, signToken, type BuiltEmail, type TokenKind } from "@repo/core";
import { config } from "../config";
import type { SendWithProduct } from "../events/record";

/**
 * Builds the email for a send. Tokens are derived from the send id and the
 * secret alone, so the same send always produces the same email.
 */
export function emailForSend(send: SendWithProduct, options = { openPixel: true }): BuiltEmail {
  const token = (kind: TokenKind, value: string) =>
    signToken({ sendId: send.id, kind, value }, config.tokenSecret);
  const openPixelUrl = `${config.publicApiUrl}/b/${token("open", "0")}.gif`;

  return buildReviewEmail({
    productName: send.product.name,
    productImageUrl: send.product.imageUrl,
    starLinks: Array.from(
      { length: MAX_STARS },
      (_, i) => `${config.publicApiUrl}/r/${token("link", String(i + 1))}`,
    ),
    // The dashboard preview points the pixel nowhere, so looking at the
    // preview is never logged as the recipient opening the email.
    openPixelUrl: options.openPixel ? openPixelUrl : "about:blank",
  });
}
