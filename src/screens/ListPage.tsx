import { useState, type FormEvent } from "react";
import { BookCover } from "../components/BookCover";
import { Progress } from "../components/Progress";
import { Stars } from "../components/Stars";
import { addBook, deleteBook, deleteList, getBooks, getList, moveBackToRead, setReadingNow, stopReading } from "../lib/api";
import { ratingLabel } from "../lib/ratings";
import { go } from "../lib/router";
import { useMe } from "../lib/session";
import type { Book, BookStatus } from "../lib/types";
import { useAsync } from "../lib/useAsync";

export function ListPage({ id }: { id: string }) {
  const me = useMe();
  const list = useAsync(() => getList(id), [id]);
  const books = useAsync(() => getBooks(id), [id]);
  const [tab, setTab] = useState<BookStatus>(window.location.hash.includes("tab=read") ? "read" : "to_read");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  if (list.error) return <main className="screen"><a className="label label-link" href="#/">‹ back</a><p className="error">{list.error}</p></main>;
  if (!list.data) return <main className="screen" />;

  const mine = list.data.owner_id === me.id;
  const all = books.data ?? [];
  const read = all.filter((b) => b.status === "read");
  const toRead = all.filter((b) => b.status === "to_read").sort((a, b) => Number(b.reading_now) - Number(a.reading_now));
  const shown = tab === "to_read" ? toRead : read;

  async function run(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
      books.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await run(() => addBook(me.id, id, title, author, all.at(-1)?.color));
    setTitle("");
    setAuthor("");
    setTab("to_read");
    setAdding(false);
  }

  async function removeList() {
    if (!confirm(`Delete "${list.data!.name}" and its ${all.length} books? This can't be undone.`)) return;
    await deleteList(id);
    go("/");
  }

  return (
    <main className="screen">
      <div className="top">
        <a className="label label-link" href={mine ? "#/" : `#/u/${list.data.owner.username}`}>
          ‹ {mine ? "your lists" : `${list.data.owner.display_name.split(" ")[0].toLowerCase()}'s lists`}
        </a>
      </div>
      <h1 className="title" style={{ marginBottom: "var(--space-md)" }}>{list.data.name.toLowerCase()}</h1>
      <div className="list-row-head caption" style={{ color: "var(--color-ink)" }}>
        <span>{read.length} of {all.length} read</span>
        <span>{all.length ? Math.round((read.length / all.length) * 100) : 0}%</span>
      </div>
      <Progress read={read.length} total={all.length} label={`${read.length} of ${all.length} read`} />

      <div className="tabs" role="tablist">
        <button role="tab" className="label" aria-selected={tab === "to_read"} onClick={() => setTab("to_read")}>To read · {toRead.length}</button>
        <button role="tab" className="label" aria-selected={tab === "read"} onClick={() => setTab("read")}>Read · {read.length}</button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {books.data && shown.length === 0 && (
        <p className="empty">{tab === "to_read" ? (mine ? "Nothing to read yet. Add a book below." : "Nothing on the to-read side.") : "Nothing finished yet."}</p>
      )}
      {shown.map((b) => (
        <BookRow key={b.id} book={b} mine={mine} open={open === b.id} onToggle={() => setOpen(open === b.id ? null : b.id)} run={run} />
      ))}

      {mine && adding && (
        <form className="inline-form" onSubmit={add}>
          <input className="input serif" autoFocus placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          <input className="input" placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={120} />
          <div className="form-buttons">
            <button className="btn btn-small" disabled={!title.trim()}>add to list</button>
            <button type="button" className="text-btn" onClick={() => setAdding(false)}>cancel</button>
          </div>
        </form>
      )}

      {mine && (
        <div className="bottom">
          {!adding && <button className="btn" onClick={() => setAdding(true)}>+ add a book</button>}
          <button className="text-btn" onClick={removeList}>delete this list</button>
        </div>
      )}
    </main>
  );
}

function BookRow({ book, mine, open, onToggle, run }: { book: Book; mine: boolean; open: boolean; onToggle: () => void; run: (fn: () => Promise<unknown>) => Promise<void> }) {
  const rating = ratingLabel(book.rating);
  const body = (
    <>
      <BookCover color={book.color} />
      <span className="row-main">
        <span className="serif lead" style={{ display: "block" }}>{book.title}</span>
        {book.author && <span className="caption" style={{ display: "block" }}>{book.author}</span>}
        {book.reading_now && book.status === "to_read" && <span className="tag label">Reading now</span>}
        {book.rating && <span className="caption verdict"><Stars rating={book.rating} />“{rating}”</span>}
      </span>
    </>
  );
  if (!mine) return <div className="row">{body}</div>;
  return (
    <>
      <button className="row" aria-expanded={open} onClick={onToggle} style={open ? { borderBottom: 0 } : undefined}>{body}</button>
      {open && (
        <div className="actions">
          {book.status === "to_read" && !book.reading_now && <button className="btn btn-small" onClick={() => run(() => setReadingNow(book))}>start reading</button>}
          {book.status === "to_read" && book.reading_now && <button className="btn btn-small" onClick={() => run(() => stopReading(book))}>stop reading</button>}
          {book.status === "to_read" && <button className="btn btn-small" onClick={() => go(`/book/${book.id}/finish`)}>finished it</button>}
          {book.status === "read" && <button className="btn btn-small" onClick={() => run(() => moveBackToRead(book.id))}>mark as unread</button>}
          <button className="btn btn-small" onClick={() => confirm(`Delete "${book.title}"?`) && run(() => deleteBook(book.id))}>delete</button>
        </div>
      )}
    </>
  );
}
