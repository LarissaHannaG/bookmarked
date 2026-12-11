import { useState } from "react";
import { BookCover } from "../components/BookCover";
import { finishBook, getBook } from "../lib/api";
import { RATINGS } from "../lib/ratings";
import { go } from "../lib/router";
import { useAsync } from "../lib/useAsync";

/** The finishing moment: pick a playful 1–5 rating, then it's on the "read" side. */
export function Finish({ id }: { id: string }) {
  const book = useAsync(() => getBook(id), [id]);
  const [rating, setRating] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (book.error) return <main className="screen"><p className="error">{book.error}</p></main>;
  if (!book.data) return <main className="screen" />;
  const b = book.data;
  const days = b.started_at ? Math.max(1, Math.round((Date.now() - new Date(b.started_at).getTime()) / 86_400_000)) : null;

  async function save() {
    if (!rating) return;
    setBusy(true);
    try {
      await finishBook(id, rating);
      go(`/list/${b.list_id}?tab=read`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <main className="screen">
      <div className="top"><a className="label label-link" href={`#/list/${b.list_id}`}>‹ not yet</a></div>
      <div style={{ marginTop: "var(--space-lg)" }}><BookCover color={b.color} width={44} height={64} /></div>
      <h1 className="title">you finished {b.title}.</h1>
      <span className="label section-label">{days ? `${days} ${days === 1 ? "day" : "days"} · ` : ""}how was it?</span>
      <div role="radiogroup" aria-label="Rating">
        {RATINGS.map((label, i) => (
          <button key={label} className="rating" role="radio" aria-checked={rating === i + 1} onClick={() => setRating(i + 1)}>
            <span className="num">{i + 1}</span>
            <span className="serif lead">{label}</span>
          </button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="bottom">
        <button className="btn" disabled={!rating || busy} onClick={save}>{busy ? "saving…" : "put it on the read side"}</button>
      </div>
    </main>
  );
}
