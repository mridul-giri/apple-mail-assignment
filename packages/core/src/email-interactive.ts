import { EMAIL_COLORS as C } from "./email-colors";
import { escapeHtml } from "./html";
import { MAX_STARS, TAGS } from "./selection";

/**
 * The interactive version: stars, tags, a confirm step and a thank-you state, with no JavaScript.
 * Hidden inputs come before the content; labels toggle them and `input:checked ~ block` rules restyle it.
 * A rule that sets a background image is a beacon: the client requests it only while the rule matches.
 *  - capability switch: a pre-checked checkbox reveals this block and hides the fallback links.
 *  - star beacons: one per star, evidence only.
 *  - confirm beacons: one per combination of stars and tags (5 x 8 = 40); the answer is the receipt image.
 *  - decoy: the same kind of rule on an input nothing can check.
 * Every rule ends in `!important` where it overrides an inline style.
 */
export interface InteractiveBeacons {
  interactiveProbe: string;
  /** One beacon per star, index 0 = 1 star. */
  stars: string[];
  confirm: (stars: number, tagMask: number) => string;
  decoy: string;
}

const STARS = Array.from({ length: MAX_STARS }, (_, index) => index + 1);
const TAG_BITS = TAGS.map((_, bit) => bit);
const BLOCK = "~ .r-interactive";
const url = (address: string) => `url('${escapeHtml(address)}')`;
const HIDDEN = "display:none;";

/** The inputs every rule depends on. They must come before both blocks, in this order. */
export function interactiveInputs(): string {
  return [
    `<input type="checkbox" id="r-cap" checked style="${HIDDEN}">`,
    ...STARS.map((n) => `<input type="radio" name="r-star" id="r-s${n}" style="${HIDDEN}">`),
    ...TAG_BITS.map((bit) => `<input type="checkbox" id="r-t${bit}" style="${HIDDEN}">`),
    `<input type="checkbox" id="r-ok" style="${HIDDEN}">`,
    `<input type="checkbox" id="r-never" style="${HIDDEN}">`,
  ].join("\n            ");
}

function confirmRules(beacons: InteractiveBeacons): string[] {
  const rules: string[] = [];
  for (const stars of STARS) {
    for (let mask = 0; mask < 1 << TAGS.length; mask++) {
      const tags = TAG_BITS.map(
        (bit) => `#r-t${bit}${mask & (1 << bit) ? ":checked" : ":not(:checked)"}`,
      ).join(" ~ ");
      rules.push(
        `#r-s${stars}:checked ~ ${tags} ~ #r-ok:checked ${BLOCK} .r-receipt{background-image:${url(beacons.confirm(stars, mask))};}`,
      );
    }
  }
  return rules;
}

export function interactiveCss(beacons: InteractiveBeacons): string {
  if (beacons.stars.length !== MAX_STARS) throw new Error("expected one beacon per star");
  const anyStar = (target: string) => STARS.map((n) => `#r-s${n}:checked ${BLOCK} ${target}`).join(",");
  // Picking n stars colours stars 1 to n.
  const filled = STARS.flatMap((n) =>
    STARS.filter((k) => k <= n).map((k) => `#r-s${n}:checked ${BLOCK} .r-st${k}`),
  ).join(",");

  return [
    `#r-cap:checked ~ .r-fallback{display:none !important;}`,
    `#r-cap:checked ${BLOCK}{display:block !important;background-image:${url(beacons.interactiveProbe)};background-repeat:no-repeat;}`,
    `${filled}{color:${C.star} !important;}`,
    `${anyStar(".r-confirm")}{display:block !important;}`,
    ...STARS.flatMap((n) => [
      `#r-s${n}:checked ${BLOCK} .r-b${n}{background-image:${url(beacons.stars[n - 1]!)};}`,
      `#r-s${n}:checked ${BLOCK} .r-p${n}{display:block !important;}`,
    ]),
    ...TAG_BITS.map(
      (bit) =>
        `#r-t${bit}:checked ${BLOCK} .r-tag${bit}{background-color:${C.ink} !important;border-color:${C.ink} !important;color:#ffffff !important;}`,
    ),
    `#r-ok:checked ${BLOCK} .r-form{display:none !important;}`,
    `#r-ok:checked ${BLOCK} .r-thanks{display:block !important;}`,
    ...confirmRules(beacons),
    `#r-never:checked ${BLOCK} .r-bd{background-image:${url(beacons.decoy)};}`,
  ].join("\n");
}

/** The interactive block. Hidden by its inline style, so a client that drops the style sheet shows only the fallback. */
export function interactiveBlock(font: string, starLinks: string[]): string {
  const starLabels = STARS.map(
    (n) =>
      `<label for="r-s${n}" class="r-st${n}" title="${n} star${n === 1 ? "" : "s"}" style="display:inline-block;width:46px;font-size:38px;line-height:46px;color:${C.starOff};cursor:pointer;">&#9733;</label>`,
  ).join("");
  const tagLabels = TAGS.map(
    (tag, bit) =>
      `<label for="r-t${bit}" class="r-tag${bit}" style="display:inline-block;margin:4px 3px;padding:9px 14px;border:1px solid ${C.starOff};border-radius:4px;font-size:14px;line-height:20px;color:${C.ink};cursor:pointer;">${escapeHtml(tag)}</label>`,
  ).join("");
  const chosen = STARS.map(
    (n) =>
      `<div class="r-p${n}" style="${HIDDEN}">You rated it ${n} of 5. <a href="${escapeHtml(starLinks[n - 1]!)}" style="color:${C.ink};">Change it on the web</a></div>`,
  ).join("");
  const holder = "width:1px;height:1px;font-size:0;line-height:0;";
  const holders = [...STARS.map((n) => `r-b${n}`), "r-bd"]
    .map((name) => `<div class="${name}" style="${holder}"></div>`)
    .join("");

  return `<div class="r-interactive" style="${HIDDEN}${font}text-align:center;">
              <div class="r-form">
                <div style="padding:0 0 14px;font-size:16px;line-height:24px;color:${C.slate};">How was it? Tap a star to rate.</div>
                <div>${starLabels}</div>
                <div style="padding:12px 0 0;">${tagLabels}</div>
                <label for="r-ok" class="r-confirm" style="${HIDDEN}width:220px;margin:20px auto 0;padding:13px 0;border-radius:4px;background-color:${C.ink};font-size:13px;line-height:20px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;cursor:pointer;">Submit rating</label>
              </div>
              <div class="r-thanks" style="${HIDDEN}">
                <div style="padding:8px 0 10px;font-size:22px;line-height:28px;font-weight:500;letter-spacing:-0.02em;color:${C.ink};">Thank you!</div>
                <div style="position:relative;width:280px;height:44px;margin:0 auto;">
                  <div style="font-size:13px;line-height:22px;color:${C.slate};">Saving your rating&hellip; If this message stays, use the link below.</div>
                  <div class="r-receipt" style="position:absolute;top:0;left:0;width:280px;height:44px;background-repeat:no-repeat;background-size:280px 44px;"></div>
                </div>
                <div style="padding:10px 0 0;font-size:14px;line-height:22px;color:${C.slate};">${chosen}</div>
              </div>
              ${holders}
            </div>`;
}
