import {
  buildAmpEmail,
  buildExperimentEmail,
  buildReviewEmail,
  formatSelection,
  MAX_STARS,
  signToken,
  type BuiltEmail,
  type TokenKind,
} from "@repo/core";
import { config } from "../config";
import type { SendWithProduct } from "../events/record";

/**
 * Builds the email for a send. The same send always produces the same email.
 * With `live: false` (the dashboard preview) every beacon points nowhere; the star links stay real.
 */
export function emailForSend(
  send: SendWithProduct,
  options: { live: boolean; amp?: boolean } = { live: true },
): BuiltEmail {
  const token = (kind: TokenKind, value: string) =>
    signToken({ sendId: send.id, kind, value }, config.tokenSecret);
  const beacon = (kind: TokenKind, value: string) =>
    options.live ? `${config.publicApiUrl}/b/${token(kind, value)}.gif` : "about:blank";
  const perStar = <T>(make: (stars: string) => T) =>
    Array.from({ length: MAX_STARS }, (_, i) => make(String(i + 1)));

  if (send.template === "experiment") {
    return buildExperimentEmail({
      label: send.note ?? send.orderId,
      openPixelUrl: beacon("open", "0"),
      starBeaconUrls: perStar((stars) => beacon("star", stars)),
      decoyUrl: beacon("decoy", "0"),
      interactiveProbeUrl: beacon("probe", "interactive"),
      tickProbeUrl: beacon("probe", "tick"),
      redirectProbeUrls: [beacon("probe", "redirect-1"), beacon("probe", "redirect-2")],
      errorProbeUrls: [beacon("probe", "error-1"), beacon("probe", "error-2")],
      focusProbeUrl: beacon("probe", "focus"),
      typedProbeUrl: beacon("probe", "typed"),
      formProbeUrl: beacon("probe", "form"),
    });
  }

  const starLinks = perStar((stars) => `${config.publicApiUrl}/r/${token("link", stars)}`);
  const email = buildReviewEmail({
    productName: send.product.name,
    productImageUrl: send.product.imageUrl,
    starLinks,
    openPixelUrl: beacon("open", "0"),
    beacons: {
      interactiveProbe: beacon("probe", "interactive"),
      stars: perStar((stars) => beacon("star", stars)),
      confirm: (stars, tagMask) => beacon("confirm", formatSelection(stars, tagMask)),
      decoy: beacon("decoy", "0"),
    },
  });
  // The dashboard preview asks for the AMP version even when sending it is switched off.
  if (!(options.amp ?? config.mailAmp)) return email;
  return {
    ...email,
    amp: buildAmpEmail({
      productName: send.product.name,
      productImageUrl: send.product.imageUrl,
      formUrl: `${config.publicApiUrl}/amp/${token("amp", "0")}`,
      starLinks,
      openPixelUrl: beacon("open", "0"),
      ampProbeUrl: beacon("probe", "amp"),
    }),
  };
}
