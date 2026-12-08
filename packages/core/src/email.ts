import { interactiveBlock, interactiveCss, interactiveInputs, type InteractiveBeacons } from "./email-interactive";
import { escapeHtml } from "./html";
import { MAX_STARS } from "./selection";

export interface ReviewEmailInput {
  productName: string;
  productImageUrl: string;
  /** One signed rating-page link per star, index 0 = 1 star. */
  starLinks: string[];
  openPixelUrl: string;
  beacons: InteractiveBeacons;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
  /** The AMP version, when the sender is set up to send one. */
  amp?: string;
}

const FONT = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;";

/**
 * Outlook on Windows renders with Word, which ignores `display:none` on some
 * elements and draws form inputs as text boxes. Conditional comments keep the
 * interactive parts out of it altogether: Word skips what is between these two
 * markers, and every other client treats them as plain comments.
 */
export const NOT_OUTLOOK_START = "<!--[if !mso]><!-->";
export const NOT_OUTLOOK_END = "<!--<![endif]-->";

/**
 * The review email, in two versions inside one message.
 *
 * Fallback (shown unless the style sheet says otherwise): every star is an
 * ordinary link to the hosted rating page with that rating pre-filled, so it
 * works in any client. Interactive: stars, tags and a confirm step inside the
 * email, revealed by the capability switch (see email-interactive.ts).
 */
export function buildReviewEmail(input: ReviewEmailInput): BuiltEmail {
  if (input.starLinks.length !== MAX_STARS) throw new Error("expected one link per star");
  const name = escapeHtml(input.productName);

  const stars = input.starLinks
    .map((link, index) => {
      const count = index + 1;
      const label = `${count} star${count === 1 ? "" : "s"}`;
      return `<td align="center" style="padding:0 4px;">
            <a href="${escapeHtml(link)}" title="${label}" style="${FONT}display:block;width:44px;text-decoration:none;color:#b7791f;">
              <span style="display:block;font-size:34px;line-height:40px;">&#9733;</span>
              <span style="display:block;font-size:12px;line-height:16px;color:#555555;">${count}</span>
            </a>
          </td>`;
    })
    .join("\n          ");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>How was your ${name}?</title>
${NOT_OUTLOOK_START}
<style>
${interactiveCss(input.beacons)}
</style>
${NOT_OUTLOOK_END}
</head>
<body style="margin:0;padding:0;background:#f4f4f2;">
<div style="display:none;max-height:0;overflow:hidden;">How was your ${name}? Tap a star to rate it.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;">
  <tr>
    <td align="center" style="padding:24px 12px;">
      <!--[if mso]><table role="presentation" width="420" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:420px;background:#ffffff;border-radius:12px;">
        <tr>
          <td align="center" style="padding:28px 24px 8px;">
            <img src="${escapeHtml(input.productImageUrl)}" width="200" height="200" alt="${name}" style="display:block;border-radius:8px;">
          </td>
        </tr>
        <tr>
          <td align="center" style="${FONT}padding:12px 24px 0;font-size:18px;line-height:24px;font-weight:600;color:#1a1a1a;">${name}</td>
        </tr>
        <tr>
          <td align="center" style="padding:4px 24px 28px;">
            ${NOT_OUTLOOK_START}
            ${interactiveInputs()}
            ${NOT_OUTLOOK_END}
            <div class="r-fallback">
              <div style="${FONT}padding:0 0 16px;font-size:15px;line-height:22px;color:#555555;">How was it? Tap a star to rate.</div>
              <table role="presentation" cellpadding="0" cellspacing="0" align="center">
                <tr>
          ${stars}
                </tr>
              </table>
            </div>
            ${NOT_OUTLOOK_START}
            ${interactiveBlock(FONT, input.starLinks)}
            ${NOT_OUTLOOK_END}
          </td>
        </tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
<img src="${escapeHtml(input.openPixelUrl)}" width="1" height="1" alt="" style="display:block;border:0;">
</body>
</html>`;

  const text = [
    `How was your ${input.productName}?`,
    "",
    ...input.starLinks.map((link, index) => `${index + 1} star${index === 0 ? "" : "s"}: ${link}`),
  ].join("\n");

  return { subject: `How was your ${input.productName}?`, html, text };
}
