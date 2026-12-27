import { useState } from "react";
import { BookInfo } from "../components/BookInfo";
import { Verdict } from "../components/Stars";
import { getFinishedBooks, getTopBooks, saveTopBooks } from "../lib/api";
import { useMe } from "../lib/session";
import type { Book } from "../lib/types";
import { useAsync } from "../lib/useAsync";

const SPOTS = [0, 1, 2];

/** Your own top 3: the picks at the top, every book you've read below. Each tap saves right away. */
export function TopThree() {
  const me = useMe();
  const saved = useAsync(() => getTopBooks(me.id), [me.id]);
  const finished = useAsync(() => getFinishedBooks(me.id), [me.id]);
  const [edited, setEdited] = useState<Book[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  const loadError = saved.error ?? finished.error;
  const picks = edited ?? saved.data;
  const full = picks?.length === SPOTS.length;
  const term = q.trim().toLowerCase();
  const hits = (finished.data ?? [])
    .filter((b) => !picks?.some((p) => p.id === b.id) && `${b.title} ${b.author}`.toLowerCase().includes(term))
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)); // same rating: stays newest first

  async function change(next: Book[]) {
    setError("");
    setEdited(next);
    try {
      await saveTopBooks(me.id, next.map((b) => b.id));
    } catch (err) {
      setError(`That didn't save: ${err instanceof Error ? err.message : String(err)}`);
      setEdited(null);
      saved.reload();
    }
  }

  return (
    <main className="screen">
      <div className="top"><a className="label label-link" href="#/">‹ your lists</a></div>
      <h1 className="title">your top 3</h1>
      {loadError && <p className="error">{loadError}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {picks && finished.data && (
        <>
          <section className="ruled">
            {SPOTS.map((i) => {
              const book = picks[i];
              return book ? (
                <button key={i} className="row" onClick={() => change(picks.filter((p) => p.id !== book.id))}>
                  <span className="serif num">{i + 1}</span>
                  <BookInfo book={book} end="remove" />
                </button>
              ) : (
                <div key={i} className="row">
                  <span className="serif num">{i + 1}</span>
                  <span className="slot" aria-hidden />
                  <span className="caption">empty</span>
                </div>
              );
            })}
          </section>
          <section className="section">
            <span className="label section-label">Pick from the books you've read</span>
            {finished.data.length === 0 ? (
              <p className="empty">Nothing to pick from yet. Books show up here once you've finished them.</p>
            ) : (
              <>
                <input className="input" type="search" placeholder="Search by title or author" aria-label="Search the books you've read" value={q} onChange={(e) => setQ(e.target.value)} />
                {hits.length === 0 && <p className="empty">{term ? "No other book you've read matches that." : "No other finished books yet."}</p>}
                {hits.map((b) => (
                  <button
                    key={b.id}
                    className="row"
                    disabled={full}
                    onClick={() => {
                      setQ("");
                      change([...picks, b]);
                    }}
                  >
                    <BookInfo book={b}><Verdict rating={b.rating} /></BookInfo>
                  </button>
                ))}
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
