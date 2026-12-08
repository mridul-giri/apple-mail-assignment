import { EMAIL_COLORS, escapeHtml, MAX_STARS, TAGS, type Selection } from "@repo/core";

const C = EMAIL_COLORS;

// Same look as the email: one bordered card on a cool ground, ink actions.
const STYLE = `
  * { box-sizing: border-box; }
  body { margin: 0; background: ${C.ground}; color: ${C.ink}; font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; -webkit-text-size-adjust: 100%; }
  main { max-width: 480px; margin: 32px auto; padding: 32px 24px; background: ${C.card}; border: 1px solid ${C.line}; border-radius: 8px; text-align: center; }
  img { border-radius: 6px; max-width: 100%; height: auto; }
  h1 { margin: 20px 0 6px; font-size: 26px; line-height: 1.2; font-weight: 500; letter-spacing: -0.02em; text-wrap: balance; }
  p { margin: 0 0 20px; color: ${C.slate}; }
  fieldset { border: 0; margin: 0 0 24px; padding: 0; min-width: 0; }
  legend { margin: 0 auto 10px; padding: 0; font-size: 14px; font-weight: 600; }
  .stars { display: flex; justify-content: center; gap: 6px; }
  .stars label, .tags label { cursor: pointer; }
  .stars label { flex: 1 1 0; max-width: 64px; }
  .stars input, .tags input { position: absolute; opacity: 0; }
  .stars span { display: block; padding: 11px 0; border: 1px solid ${C.starOff}; border-radius: 6px; font-size: 17px; font-weight: 500; }
  .stars svg { width: 16px; height: 16px; margin: 0 0 3px 1px; vertical-align: middle; fill: ${C.star}; }
  .stars input:checked + span { border-color: ${C.star}; background: #fdf6e7; box-shadow: inset 0 0 0 1px ${C.star}; font-weight: 700; }
  .tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .tags span { display: block; padding: 10px 14px; border: 1px solid ${C.starOff}; border-radius: 4px; font-size: 14px; line-height: 20px; }
  .tags input:checked + span { border-color: ${C.ink}; background: ${C.ink}; color: #fff; }
  input:focus-visible + span { outline: 2px solid ${C.ink}; outline-offset: 2px; }
  button { width: 100%; min-height: 48px; padding: 13px; border: 0; border-radius: 4px; background: ${C.ink}; color: #fff; font: inherit; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
  button:focus-visible { outline: 2px solid ${C.ink}; outline-offset: 2px; }
  .saved { padding: 12px 14px; border: 1px solid #b9dfc6; border-radius: 4px; background: #e8f5ec; color: #14532d; font-weight: 600; }
  @media (max-width: 520px) {
    body { background: ${C.card}; }
    main { margin: 0; padding: 28px 20px 40px; border: 0; border-radius: 0; }
  }
`;

const STAR = `<svg viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,1.6 12.5,7.2 18.6,7.9 14.1,12 15.3,18 10,15 4.7,18 5.9,12 1.4,7.9 7.5,7.2"/></svg>`;

function page(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)}</title>
<style>${STYLE}</style>
</head>
<body><main>${body}</main></body>
</html>`;
}

export interface RatingPageInput {
  productName: string;
  productImageUrl: string;
  /** What to pre-select: the star from the link, or the choice just saved. */
  selection: Selection;
  saved: boolean;
}

export function ratingPage(input: RatingPageInput): string {
  const name = escapeHtml(input.productName);

  const stars = Array.from({ length: MAX_STARS }, (_, i) => i + 1)
    .map(
      (n) =>
        `<label><input type="radio" name="stars" value="${n}" required aria-label="${n} star${n === 1 ? "" : "s"}"${n === input.selection.stars ? " checked" : ""}><span>${n} ${STAR}</span></label>`,
    )
    .join("");

  const tags = TAGS.map(
    (tag, bit) =>
      `<label><input type="checkbox" name="tags" value="${bit}"${input.selection.tags.includes(tag) ? " checked" : ""}><span>${escapeHtml(tag)}</span></label>`,
  ).join("");

  const saved = input.saved
    ? `<p class="saved" role="status">Thank you. Your ${input.selection.stars}-star rating is saved.</p>`
    : "";

  return page(
    `Rate ${input.productName}`,
    `<img src="${escapeHtml(input.productImageUrl)}" width="160" height="160" alt="">
    <h1>${name}</h1>
    <p>${input.saved ? "You can change your rating below." : "How was it?"}</p>
    ${saved}
    <form method="post">
      <fieldset><legend>Your rating</legend><div class="stars">${stars}</div></fieldset>
      <fieldset><legend>Anything to add? (optional)</legend><div class="tags">${tags}</div></fieldset>
      <button type="submit">${input.saved ? "Update rating" : "Submit rating"}</button>
    </form>`,
  );
}

export function messagePage(title: string, message: string): string {
  return page(title, `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>`);
}
