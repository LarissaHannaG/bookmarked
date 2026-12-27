import type { ReactNode } from "react";
import type { Book } from "../lib/types";
import { BookCover } from "./BookCover";

/** What's inside a book row: cover, title, author, anything extra below, and a small grey note on the right. */
export function BookInfo({ book, end, children }: { book: Pick<Book, "title" | "author" | "color">; end?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <BookCover color={book.color} />
      <span className="row-main">
        <span className="serif lead" style={{ display: "block" }}>{book.title}</span>
        {book.author && <span className="caption" style={{ display: "block" }}>{book.author}</span>}
        {children}
      </span>
      {end && <span className="caption row-end">{end}</span>}
    </>
  );
}
