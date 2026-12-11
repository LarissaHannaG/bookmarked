import { tokens } from "../../design/tokens";

/** A book "cover": vertical tonal stripes in one of the token book colours. */
export function BookCover({ color, width = 26, height = 38 }: { color: number; width?: number; height?: number }) {
  const i = ((color % tokens.books.length) + tokens.books.length) % tokens.books.length;
  return (
    <span
      className="cover"
      aria-hidden
      style={{
        width,
        height,
        background: `repeating-linear-gradient(90deg, var(--book-${i}-stripe) 0 var(--book-stripe), var(--book-${i}-light) var(--book-stripe) calc(var(--book-stripe) * 2))`,
      }}
    />
  );
}
