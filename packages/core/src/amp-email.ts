import { escapeHtml } from "./html";
import { MAX_STARS, TAGS } from "./selection";

export interface AmpEmailInput {
  productName: string;
  productImageUrl: string;
  /** Where the form is sent: a signed address for this send. */
  formUrl: string;
  /** One signed rating-page link per star, index 0 = 1 star. Offered when saving fails. */
  starLinks: string[];
  openPixelUrl: string;
  /** Fetched only when a client renders this version of the email. */
  ampProbeUrl: string;
}

/**
 * The AMP version of the review email, for clients that render AMP for Email
 * (Gmail). It is a third part of the same message, next to the text and HTML.
 *
 * Unlike the CSS version it sends a real form: stars and tags travel in one
 * request the client makes when the shopper presses Submit, together with an
 * optional written part (the one thing the CSS version cannot carry), and the server's
 * JSON answer fills the thank-you state.
 *
 * AMP rules that shape this file: no `!important`, so every colour lives in
 * the style sheet and none inline; images are `amp-img` with a fixed size; the
 * form may only use `action-xhr` with an absolute https address.
 *
 * Stars are written 5 to 1 and laid out right to left, so that
 * `input:checked ~ label` colours the picked star and every lower one.
 */
export function buildAmpEmail(input: AmpEmailInput): string {
  if (input.starLinks.length !== MAX_STARS) throw new Error("expected one link per star");
  const name = escapeHtml(input.productName);
  const descending = Array.from({ length: MAX_STARS }, (_, index) => MAX_STARS - index);

  const stars = descending
    .map(
      (n) =>
        `<input type="radio" name="stars" id="a-s${n}" value="${n}" required><label for="a-s${n}" title="${n} star${n === 1 ? "" : "s"}">&#9733;</label>`,
    )
    .join("");
  const tags = TAGS.map(
    (tag, bit) =>
      `<input type="checkbox" name="tags" id="a-t${bit}" value="${bit}"><label for="a-t${bit}">${escapeHtml(tag)}</label>`,
  ).join("");
  const webLinks = input.starLinks
    .map((link, index) => `<a href="${escapeHtml(link)}">${index + 1}</a>`)
    .join(" ");

  return `<!doctype html>
<html ⚡4email data-css-strict>
<head>
<meta charset="utf-8">
<script async src="https://cdn.ampproject.org/v0.js"></script>
<script async custom-element="amp-form" src="https://cdn.ampproject.org/v0/amp-form-0.1.js"></script>
<script async custom-template="amp-mustache" src="https://cdn.ampproject.org/v0/amp-mustache-0.2.js"></script>
<style amp4email-boilerplate>body{visibility:hidden}</style>
<style amp-custom>
body{margin:0;padding:0;background:#ffffff;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#1a1a1a;}
.card{max-width:420px;margin:0 auto;padding:24px 16px;text-align:center;}
.photo{margin:0 auto 12px;}
.name{margin:0 0 4px;font-size:18px;line-height:24px;font-weight:600;}
.ask{margin:0 0 12px;font-size:15px;line-height:22px;color:#555555;}
.stars{direction:rtl;}
.stars input,.tags input{display:none;}
.stars label{display:inline-block;width:46px;font-size:38px;line-height:46px;color:#c9c9c9;cursor:pointer;}
.stars input:checked ~ label{color:#b7791f;}
.tags{padding:12px 0 0;}
.tags label{display:inline-block;margin:4px 3px;padding:8px 14px;border:1px solid #c9c9c9;border-radius:999px;font-size:14px;line-height:20px;cursor:pointer;}
.tags input:checked + label{background-color:#1a1a1a;border-color:#1a1a1a;color:#ffffff;}
.words{display:block;width:100%;box-sizing:border-box;margin:16px 0 0;padding:10px;border:1px solid #c9c9c9;border-radius:8px;font-family:inherit;font-size:15px;line-height:22px;color:#1a1a1a;}
.send{margin:16px 0 0;padding:12px 32px;border:0;border-radius:8px;background-color:#1a1a1a;font-size:16px;line-height:22px;font-weight:600;color:#ffffff;cursor:pointer;}
form.amp-form-submit-success .fields,form.amp-form-submitting .send{display:none;}
.done{font-size:18px;line-height:24px;font-weight:600;}
.note{padding:8px 0 0;font-size:14px;line-height:22px;color:#555555;}
.note a{color:#1a1a1a;}
</style>
</head>
<body>
<div class="card">
  <amp-img class="photo" src="${escapeHtml(input.productImageUrl)}" width="120" height="120" layout="fixed" alt="${name}"></amp-img>
  <p class="name">${name}</p>
  <form method="post" action-xhr="${escapeHtml(input.formUrl)}">
    <div class="fields">
      <p class="ask">How was it? Tap a star to rate.</p>
      <div class="stars">${stars}</div>
      <div class="tags">${tags}</div>
      <textarea class="words" name="comment" rows="3" maxlength="500" placeholder="Add a few words (optional)"></textarea>
      <input type="submit" class="send" value="Submit rating">
    </div>
    <div submit-success>
      <template type="amp-mustache">
        <div class="done">Thank you!</div>
        <div class="note">Rating saved: {{stars}} of 5.{{#commented}} Your words were saved too.{{/commented}}</div>
      </template>
    </div>
    <div submit-error>
      <template type="amp-mustache">
        <div class="note">We could not save your rating here. Rate on the web instead: ${webLinks}</div>
      </template>
    </div>
  </form>
  <amp-img src="${escapeHtml(input.openPixelUrl)}" width="1" height="1" layout="fixed" alt=""></amp-img>
  <amp-img src="${escapeHtml(input.ampProbeUrl)}" width="1" height="1" layout="fixed" alt=""></amp-img>
</div>
</body>
</html>`;
}
