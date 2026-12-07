import { escapeHtml } from "./html";
import { MAX_STARS } from "./selection";

export interface ReviewEmailInput {
  productName: string;
  productImageUrl: string;
  /** One signed rating-page link per star, index 0 = 1 star. */
  starLinks: string[];
  openPixelUrl: string;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
}

const FONT = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;";

/**
 * The link-based review email. Every star is an ordinary link to the hosted
 * rating page with that rating pre-filled, so it works in any client. This is
 * the fallback that the interactive version will wrap.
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
<title>How was your ${name}?</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;">
  <tr>
    <td align="center" style="padding:24px 12px;">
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
          <td align="center" style="${FONT}padding:4px 24px 16px;font-size:15px;line-height:22px;color:#555555;">How was it? Tap a star to rate.</td>
        </tr>
        <tr>
          <td align="center" style="padding:0 24px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
          ${stars}
              </tr>
            </table>
          </td>
        </tr>
      </table>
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
