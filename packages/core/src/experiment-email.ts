import { NOT_OUTLOOK_END, NOT_OUTLOOK_START, type BuiltEmail } from "./email";
import { escapeHtml } from "./html";
import { MAX_STARS } from "./selection";

export interface ExperimentEmailInput {
  /** Shown in the subject and body so several experiment emails can be told apart. */
  label: string;
  openPixelUrl: string;
  /** One beacon per star, index 0 = 1 star. */
  starBeaconUrls: string[];
  decoyUrl: string;
  interactiveProbeUrl: string;
  tickProbeUrl: string;
  /** Two beacons the server redirects to a one-time address, and two it answers with an error. */
  redirectProbeUrls: string[];
  errorProbeUrls: string[];
  /** Written-review test: the text field was tapped, has text in it, and the address its form is sent to. */
  focusProbeUrl: string;
  typedProbeUrl: string;
  formProbeUrl: string;
}

const FONT = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;";
const HIDDEN = "display:none;";

/**
 * The experiment email. It rates nothing: it measures how a mail client treats
 * the pieces the interactive review email is built from.
 *
 *  - Open pixel: an ordinary image, the control. Loaded whenever images are.
 *  - Capability switch: a hidden, pre-checked checkbox. Where `:checked ~` works,
 *    the interactive block replaces the fallback block and its probe is fetched.
 *  - Star beacons: a background image per star, in a rule that matches only
 *    while that star's radio input is checked.
 *  - Decoy: the same kind of rule, on an input nothing can check. A fetch of it
 *    means something read the CSS without rendering it.
 *  - Tick probe: a beacon whose response (a green pixel) fills a visible box,
 *    to see whether a beacon's image can double as a receipt.
 *
 *  - Redirect and error rows: two buttons each, to see whether a beacon that is
 *    redirected, or one that gets an error, is requested again when its rule
 *    matches a second time (an ordinary beacon is not).
 *
 *  - Written review: a text field in a form. CSS can tell that the field was
 *    tapped and that it is no longer empty, but not what was typed, so the
 *    text can only travel by sending the form. The test shows whether the mail
 *    client lets the shopper type, and where a sent form goes.
 *
 * Every input comes before the two blocks, because `~` only reaches later siblings.
 */
export function buildExperimentEmail(input: ExperimentEmailInput): BuiltEmail {
  if (input.starBeaconUrls.length !== MAX_STARS) throw new Error("expected one beacon per star");
  const label = escapeHtml(input.label);
  const url = (address: string) => `url('${escapeHtml(address)}')`;
  const stars = input.starBeaconUrls.map((address, index) => ({ n: index + 1, address }));

  const pairs = [
    { key: "r", title: "Redirect", urls: input.redirectProbeUrls },
    { key: "e", title: "Error", urls: input.errorProbeUrls },
  ];
  const pairButtons = pairs.flatMap(({ key, urls }) => urls.map((address, i) => ({ id: `${key}${i + 1}`, address })));

  const css = [
    `#x-cap:checked ~ .x-fallback{display:none !important;}`,
    `#x-cap:checked ~ .x-interactive{display:block !important;background-image:${url(input.interactiveProbeUrl)};background-repeat:no-repeat;}`,
    ...stars.flatMap(({ n, address }) => [
      `#x-s${n}:checked ~ .x-interactive .x-b${n}{background-image:${url(address)};}`,
      `#x-s${n}:checked ~ .x-interactive .x-l${n}{background-color:#1a1a1a !important;color:#ffffff !important;}`,
      `#x-s${n}:checked ~ .x-interactive .x-p${n}{display:inline !important;}`,
    ]),
    ...pairButtons.flatMap(({ id, address }) => [
      `#x-${id}:checked ~ .x-interactive .x-b${id}{background-image:${url(address)};}`,
      `#x-${id}:checked ~ .x-interactive .x-l${id}{background-color:#1a1a1a !important;color:#ffffff !important;}`,
    ]),
    `#x-never:checked ~ .x-interactive .x-bd{background-image:${url(input.decoyUrl)};}`,
    `#x-tick:checked ~ .x-interactive .x-box{background-image:${url(input.tickProbeUrl)};background-repeat:repeat;}`,
    `.x-text:focus ~ .x-bfocus{background-image:${url(input.focusProbeUrl)};}`,
    `.x-text:not(:placeholder-shown) ~ .x-btyped{background-image:${url(input.typedProbeUrl)};}`,
  ].join("\n");

  const inputs = [
    `<input type="checkbox" id="x-cap" checked style="${HIDDEN}">`,
    ...stars.map(({ n }) => `<input type="radio" name="x-star" id="x-s${n}" style="${HIDDEN}">`),
    ...pairs.flatMap(({ key, urls }) =>
      urls.map((_, i) => `<input type="radio" name="x-${key}" id="x-${key}${i + 1}" style="${HIDDEN}">`),
    ),
    `<input type="checkbox" id="x-tick" style="${HIDDEN}">`,
    `<input type="checkbox" id="x-never" style="${HIDDEN}">`,
  ].join("\n  ");

  const button =
    "display:inline-block;min-width:44px;padding:10px 0;margin:0 4px 0 0;border:1px solid #1a1a1a;border-radius:8px;text-align:center;font-size:17px;line-height:24px;color:#1a1a1a;cursor:pointer;";
  const starLabels = stars
    .map(({ n }) => `<label for="x-s${n}" class="x-l${n}" style="${button}">${n}</label>`)
    .join("");
  const picked = stars
    .map(({ n }) => `<span class="x-p${n}" style="${HIDDEN}">You picked ${n}.</span>`)
    .join("");
  const holder = "width:1px;height:1px;font-size:0;line-height:0;";
  const pairRows = pairs
    .map(
      ({ key, title, urls }) =>
        `<p style="margin:0 0 8px;"><span style="display:inline-block;min-width:76px;">${title}</span>${urls
          .map((_, i) => `<label for="x-${key}${i + 1}" class="x-l${key}${i + 1}" style="${button}">${"AB"[i]}</label>`)
          .join("")}</p>`,
    )
    .join("\n    ");
  const holders = [...stars.map(({ n }) => `x-b${n}`), ...pairButtons.map(({ id }) => `x-b${id}`), "x-bd"]
    .map((name) => `<div class="${name}" style="${holder}"></div>`)
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Beacon experiment: ${label}</title>
${NOT_OUTLOOK_START}
<style>
${css}
</style>
${NOT_OUTLOOK_END}
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="${FONT}max-width:420px;margin:0 auto;padding:20px 16px;font-size:15px;line-height:22px;color:#1a1a1a;">
  <p style="margin:0 0 4px;font-size:18px;line-height:24px;font-weight:600;">Beacon experiment</p>
  <p style="margin:0 0 16px;color:#555555;">${label}</p>
  ${NOT_OUTLOOK_START}
  ${inputs}
  ${NOT_OUTLOOK_END}
  <div class="x-fallback" style="padding:12px;border:1px solid #b7791f;border-radius:8px;">
    <strong>Version shown: FALLBACK.</strong> This mail client did not run the interactive CSS. There is nothing to tap.
  </div>
  ${NOT_OUTLOOK_START}
  <div class="x-interactive" style="${HIDDEN}">
    <p style="margin:0 0 12px;padding:12px;border:1px solid #2e9e5b;border-radius:8px;"><strong>Version shown: INTERACTIVE.</strong></p>
    <ol style="margin:0 0 16px;padding:0 0 0 20px;">
      <li>Wait one minute without tapping anything.</li>
      <li>Tap 3, then 5, then 3 again.</li>
      <li>Close this email, open it again, and tap 3.</li>
      <li>Tap &ldquo;Load the image&rdquo;.</li>
      <li>In the Redirect row tap A, B, A. Do the same in the Error row.</li>
      <li>Close this email, open it again, and tap A in both rows.</li>
      <li>Type a few made-up words in the text box, then tap &ldquo;Send text&rdquo;. Note what happens.</li>
    </ol>
    <p style="margin:0 0 8px;">${starLabels}</p>
    <p style="margin:0 0 20px;min-height:22px;color:#555555;">${picked}</p>
    <p style="margin:0 0 8px;"><label for="x-tick" style="${button}padding:10px 16px;">Load the image</label></p>
    <div class="x-box" style="margin:0 0 20px;padding:16px 12px;border:1px solid #1a1a1a;border-radius:8px;">This box turns green when the image has loaded.</div>
    ${pairRows}
    <form method="get" action="${escapeHtml(input.formProbeUrl)}" style="margin:20px 0 0;">
      <p style="margin:0 0 8px;">Written review</p>
      <textarea class="x-text" name="text" rows="3" maxlength="200" placeholder="Type a few made-up words" style="${FONT}display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border:1px solid #1a1a1a;border-radius:8px;font-size:16px;line-height:22px;"></textarea>
      <div class="x-bfocus" style="${holder}"></div>
      <div class="x-btyped" style="${holder}"></div>
      <button type="submit" style="${FONT}${button}padding:10px 16px;background:#ffffff;">Send text</button>
    </form>
    ${holders}
  </div>
  ${NOT_OUTLOOK_END}
</div>
<img src="${escapeHtml(input.openPixelUrl)}" width="1" height="1" alt="" style="display:block;border:0;">
</body>
</html>`;

  const text = [
    `Beacon experiment: ${input.label}`,
    "",
    "This email measures how a mail client loads images. It only works in the HTML version.",
  ].join("\n");

  return { subject: `Beacon experiment: ${input.label}`, html, text };
}
