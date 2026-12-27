import { RATINGS, ratingLabel } from "../lib/ratings";

const STAR = "M12 2.8l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.6l6.4-.9z";

/** A 1–5 rating as stars: filled up to the rating, outlined after it. */
export function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <span className={`stars stars-${size}`} role="img" aria-label={`${rating} of ${RATINGS.length} stars`}>
      {RATINGS.map((label, i) => (
        <svg key={label} viewBox="0 0 24 24" className={i < rating ? "filled" : undefined} aria-hidden>
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/** The line under a rated book: stars, then the words. */
export function Verdict({ rating }: { rating: number | null }) {
  if (!rating) return null;
  return <span className="caption verdict"><Stars rating={rating} />“{ratingLabel(rating)}”</span>;
}
