import { useState } from "react";
import { BookCover } from "../components/BookCover";
import { getFinishedBooks } from "../lib/api";
import { useMe } from "../lib/session";
import type { Book } from "../lib/types";
import { useAsync } from "../lib/useAsync";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 86_400_000;

export function Stats() {
  const me = useMe();
  const finished = useAsync(() => getFinishedBooks(me.id), [me.id]);
  const [tab, setTab] = useState<"month" | "year">("month");
  const now = new Date();
  const year = now.getFullYear();

  const thisYear = (finished.data ?? []).filter((b) => new Date(b.finished_at!).getFullYear() === year);
  const byMonth = MONTHS.map((_, m) => thisYear.filter((b) => new Date(b.finished_at!).getMonth() === m));
  const perMonth = byMonth.map((books) => books.length);
  const thisMonth = byMonth[now.getMonth()];
  const max = Math.max(1, ...perMonth);
  const timed = (finished.data ?? []).filter((b) => b.started_at);
  const avgDays = timed.length
    ? Math.max(1, Math.round(timed.reduce((sum, b) => sum + (new Date(b.finished_at!).getTime() - new Date(b.started_at!).getTime()), 0) / timed.length / DAY))
    : null;

  return (
    <main className="screen">
      <div className="top">
        <a className="label label-link" href="#/">‹ your lists</a>
        <span className="label">stats · {year}</span>
      </div>
      {finished.error && <p className="error">{finished.error}</p>}
      <div className="huge serif">{finished.data ? thisYear.length : " "}</div>
      <h1 style={{ fontSize: "var(--type-title-size)" }}>{thisYear.length === 1 ? "book" : "books"} read this year.</h1>

      <div className="bars" aria-label="Books read per month">
        {perMonth.map((n, m) => (
          <i key={m} title={`${n}`} style={{ height: `${(n / max) * 100}%`, opacity: m > now.getMonth() ? 0 : 1 }} />
        ))}
      </div>
      <div className="bar-labels" aria-hidden>
        {MONTHS.map((l, m) => <span key={m} className={m === now.getMonth() ? "now" : undefined}>{l[0]}</span>)}
      </div>

      <div className="stat-rows">
        <div className="stat-row">
          <span className="label">Average per book</span>
          <span className="serif lead">{avgDays ? `${avgDays} ${avgDays === 1 ? "day" : "days"}` : "–"}</span>
        </div>
      </div>
      {!avgDays && <p className="caption" style={{ marginTop: "var(--space-sm)" }}>Mark a book as “reading it now” when you start it, and the average fills in once you finish.</p>}

      <div className="tabs" role="tablist">
        <button role="tab" className="label" aria-selected={tab === "month"} onClick={() => setTab("month")}>This month · {thisMonth.length}</button>
        <button role="tab" className="label" aria-selected={tab === "year"} onClick={() => setTab("year")}>This year · {thisYear.length}</button>
      </div>
      {finished.data && (tab === "month" ? thisMonth : thisYear).length === 0 && <p className="empty">Nothing finished this {tab} yet.</p>}
      {tab === "month"
        ? thisMonth.map((b) => <FinishedRow key={b.id} book={b} />)
        : byMonth
            .map((books, m) => ({ name: MONTHS[m], books }))
            .filter(({ books }) => books.length > 0)
            .reverse()
            .map(({ name, books }) => (
              <section key={name}>
                <h2 className="label month-label">{name}</h2>
                {books.map((b) => <FinishedRow key={b.id} book={b} />)}
              </section>
            ))}
    </main>
  );
}

function FinishedRow({ book }: { book: Book }) {
  const day = new Date(book.finished_at!);
  return (
    <div className="row">
      <BookCover color={book.color} />
      <span className="row-main">
        <span className="serif lead" style={{ display: "block" }}>{book.title}</span>
        {book.author && <span className="caption" style={{ display: "block" }}>{book.author}</span>}
      </span>
      <span className="caption row-end">{day.getDate()} {MONTHS[day.getMonth()].slice(0, 3)}</span>
    </div>
  );
}
