import { escapeHtml, MAX_STARS, TAGS, type Selection } from "@repo/core";

const STYLE = `
  body { margin: 0; background: #f4f4f2; color: #1a1a1a; font: 16px/1.5 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
  main { max-width: 420px; margin: 24px auto; padding: 28px 24px; background: #fff; border-radius: 12px; text-align: center; }
  img { border-radius: 8px; }
  h1 { font-size: 20px; margin: 12px 0 4px; }
  p { margin: 0 0 16px; color: #555; }
  fieldset { border: 0; margin: 0 0 16px; padding: 0; }
  legend { font-weight: 600; margin: 0 auto 8px; }
  .stars { display: flex; justify-content: center; gap: 6px; }
  .stars label, .tags label { cursor: pointer; }
  .stars input, .tags input { position: absolute; opacity: 0; }
  .stars span { display: block; width: 48px; padding: 6px 0; border: 2px solid #ddd; border-radius: 8px; font-size: 18px; }
  .stars input:checked + span { border-color: #b7791f; background: #fdf3dc; font-weight: 700; }
  .tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .tags span { display: block; padding: 6px 12px; border: 2px solid #ddd; border-radius: 999px; font-size: 14px; }
  .tags input:checked + span { border-color: #2f6f4f; background: #e6f4ec; }
  input:focus-visible + span { outline: 3px solid #1a5fb4; outline-offset: 2px; }
  button { width: 100%; padding: 12px; border: 0; border-radius: 8px; background: #1a1a1a; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  .saved { padding: 10px; border-radius: 8px; background: #e6f4ec; color: #1f5137; font-weight: 600; }
`;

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
  /** True right after a successful submit. */
  saved: boolean;
}

/** The hosted rating page. Opening it records nothing as a review; only Submit does. */
export function ratingPage(input: RatingPageInput): string {
  const name = escapeHtml(input.productName);

  const stars = Array.from({ length: MAX_STARS }, (_, i) => i + 1)
    .map(
      (n) =>
        `<label><input type="radio" name="stars" value="${n}" required${n === input.selection.stars ? " checked" : ""}><span>${n} &#9733;</span></label>`,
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
