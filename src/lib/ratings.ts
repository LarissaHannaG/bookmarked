/** The playful 1–5 rating, one line per point. */
export const RATINGS = [
  "Didn't finish it in spirit",
  "Had its moments",
  "Solid read",
  "Couldn't put it down",
  "Read it again tomorrow",
] as const;

export const ratingLabel = (r: number | null) => (r ? RATINGS[r - 1] : null);
