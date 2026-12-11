/** The 1–5 rating, one line per point: how the book left you. */
export const RATINGS = [
  "meh",
  "it was okay",
  "enjoyed it",
  "loved it",
  "obsessed",
] as const;

export const ratingLabel = (r: number | null) => (r ? RATINGS[r - 1] : null);
