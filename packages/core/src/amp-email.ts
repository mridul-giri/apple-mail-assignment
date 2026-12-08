import { EMAIL_COLORS as C } from "./email-colors";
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
 * The AMP version, for clients that render AMP for Email (Gmail): a third part of the same message.
 * It sends a real form, so stars, tags and written words travel in one request.
 * AMP rules that shape this file: no `!important`, so no inline colours; `amp-img` with a fixed size;
 * `action-xhr` with an absolute https address.
 * Stars are written 5 to 1 and laid out right to left, so `input:checked ~ label` colours the picked star and lower ones.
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
body{margin:0;padding:0;background:${C.card};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:${C.ink};}
.card{max-width:480px;margin:0 auto;padding:32px 20px;text-align:center;}
.photo{margin:0 auto 18px;}
.name{margin:0 0 6px;font-size:24px;line-height:30px;font-weight:500;letter-spacing:-0.02em;}
.ask{margin:0 0 14px;font-size:16px;line-height:24px;color:${C.slate};}
.stars{direction:rtl;}
.stars input,.tags input{display:none;}
.stars label{display:inline-block;width:46px;font-size:38px;line-height:46px;color:${C.starOff};cursor:pointer;}
.stars input:checked ~ label{color:${C.star};}
.tags{padding:12px 0 0;}
.tags label{display:inline-block;margin:4px 3px;padding:9px 14px;border:1px solid ${C.starOff};border-radius:4px;font-size:14px;line-height:20px;cursor:pointer;}
.tags input:checked + label{background-color:${C.ink};border-color:${C.ink};color:#ffffff;}
.words{display:block;width:100%;box-sizing:border-box;margin:18px 0 0;padding:11px 12px;border:1px solid ${C.starOff};border-radius:4px;font-family:inherit;font-size:16px;line-height:24px;color:${C.ink};}
.send{margin:20px 0 0;padding:13px 36px;border:0;border-radius:4px;background-color:${C.ink};font-size:13px;line-height:20px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;cursor:pointer;}
form.amp-form-submit-success .fields,form.amp-form-submitting .send{display:none;}
.done{font-size:22px;line-height:28px;font-weight:500;letter-spacing:-0.02em;}
.note{padding:10px 0 0;font-size:14px;line-height:22px;color:${C.slate};}
.note a{color:${C.ink};}
</style>
</head>
<body>
<div class="card">
  <amp-img class="photo" src="${escapeHtml(input.productImageUrl)}" width="144" height="144" layout="fixed" alt="${name}"></amp-img>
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
