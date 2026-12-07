/** Quick tags offered with a rating. Order matters: a tag's index is its bit in the mask. */
export const TAGS = ["Fits true to size", "Arrived fast", "Great quality"] as const;

export const MAX_STARS = 5;
const MAX_MASK = (1 << TAGS.length) - 1;

export interface Selection {
  stars: number;
  tags: string[];
}

/** Encodes stars and a tag bitmask as "stars-mask", for example "4-5". */
export function formatSelection(stars: number, tagMask: number): string {
  if (!isStars(stars)) throw new Error(`stars out of range: ${stars}`);
  if (!Number.isInteger(tagMask) || tagMask < 0 || tagMask > MAX_MASK) {
    throw new Error(`tag mask out of range: ${tagMask}`);
  }
  return `${stars}-${tagMask}`;
}

export function parseSelection(value: string): Selection | null {
  const match = /^([1-5])-([0-9]{1,2})$/.exec(value);
  if (!match) return null;
  const mask = Number(match[2]);
  if (mask > MAX_MASK) return null;
  return { stars: Number(match[1]), tags: TAGS.filter((_, bit) => mask & (1 << bit)) };
}

export function isStars(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= MAX_STARS;
}

export function tagMask(tagIndexes: number[]): number {
  return tagIndexes.reduce((mask, bit) => mask | (1 << bit), 0);
}
