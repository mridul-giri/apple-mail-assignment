import { interactiveBlock, interactiveCss, interactiveInputs, type InteractiveBeacons } from "./email-interactive";
import { EMAIL_COLORS as C } from "./email-colors";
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

const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";

/**
 * Outlook on Windows (Word) draws hidden inputs as text boxes. It skips what is between these two markers;
 * every other client reads them as plain comments.
 */
export const NOT_OUTLOOK_START = "<!--[if !mso]><!-->";
export const NOT_OUTLOOK_END = "<!--<![endif]-->";

/** The email as Outlook on Windows shows it: only the fallback links. Used by the dashboard preview. */
export function withoutInteractiveParts(html: string): string {
  return html
    .split(NOT_OUTLOOK_START)
    .map((part, index) =>
      index === 0 ? part : part.slice(part.indexOf(NOT_OUTLOOK_END) + NOT_OUTLOOK_END.length),
    )
    .join("");
}

/**
 * The review email: fallback star links that work in any client, plus the interactive block
 * that the capability switch reveals (see email-interactive.ts).
 */
export function buildReviewEmail(input: ReviewEmailInput): BuiltEmail {
  if (input.starLinks.length !== MAX_STARS) throw new Error("expected one link per star");
  const name = escapeHtml(input.productName);

  const stars = input.starLinks
    .map((link, index) => {
      const count = index + 1;
      const label = `${count} star${count === 1 ? "" : "s"}`;
      return `<td align="center" width="42" style="border:1px solid ${C.line};border-radius:6px;">
            <a href="${escapeHtml(link)}" title="${label}" style="${FONT}display:block;width:42px;padding:6px 0 8px;text-decoration:none;color:${C.star};">
              <span style="display:block;font-size:28px;line-height:34px;">&#9733;</span>
              <span style="display:block;font-size:13px;line-height:16px;font-weight:600;color:${C.ink};">${count}</span>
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
<body style="margin:0;padding:0;background:${C.ground};">
<div style="display:none;max-height:0;overflow:hidden;">How was your ${name}? Tap a star to rate it.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground};">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <!--[if mso]><table role="presentation" width="480" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:${C.card};border:1px solid ${C.line};border-radius:8px;">
        <tr>
          <td align="center" style="padding:32px 20px 0;">
            <img src="${escapeHtml(input.productImageUrl)}" width="176" height="176" alt="${name}" style="display:block;border-radius:6px;">
          </td>
        </tr>
        <tr>
          <td align="center" style="${FONT}padding:20px 20px 0;font-size:24px;line-height:30px;font-weight:500;letter-spacing:-0.02em;color:${C.ink};">${name}</td>
        </tr>
        <tr>
          <td align="center" style="padding:6px 20px 32px;">
            ${NOT_OUTLOOK_START}
            ${interactiveInputs()}
            ${NOT_OUTLOOK_END}
            <div class="r-fallback">
              <div style="${FONT}padding:0 0 18px;font-size:16px;line-height:24px;color:${C.slate};">How was it? Tap a star to rate.</div>
              <table role="presentation" cellpadding="0" cellspacing="6" align="center">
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
