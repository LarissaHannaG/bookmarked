import { useEffect, useRef, useState, type FormEvent } from "react";
import { MIN_LETTERS, plain, startsWith, suggestBooks, type Suggestion } from "../lib/suggest";

const MAX_SHOWN = 4;
const PAUSE = 400; // ms without typing before searching

/** The "add a book" form. Suggests titles while you type; adding by hand always works. */
export function AddBook({ onAdd, onCancel }: { onAdd: (title: string, author: string) => Promise<void>; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [picked, setPicked] = useState(false);
  const [found, setFound] = useState<Suggestion[]>([]);
  const [status, setStatus] = useState<"idle" | "looking" | "done">("idle");
  const form = useRef<HTMLFormElement>(null);

  // Bring the form to the top of the screen, so the keyboard doesn't cover the suggestions.
  useEffect(() => {
    form.current?.scrollIntoView({ block: "start" }); // braces: newer browsers return a promise here
  }, []);

  const typed = title.trim();
  const search = !picked && plain(typed).length >= MIN_LETTERS;
  useEffect(() => {
    if (!search) return;
    const stop = new AbortController();
    const timer = setTimeout(() => {
      suggestBooks(typed, stop.signal).then(
        (books) => {
          if (stop.signal.aborted) return;
          setFound(books);
          setStatus("done");
        },
        () => !stop.signal.aborted && setStatus("idle"), // slow or down: just let them type
      );
    }, PAUSE);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [typed, search]);

  function type(value: string) {
    setTitle(value);
    setPicked(false);
    if (value.trim() !== typed) setStatus("looking");
  }

  function pick(s: Suggestion) {
    setTitle(s.title);
    setAuthor(s.author);
    setPicked(true);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (typed) onAdd(title, author);
  }

  const shown = search ? found.filter((s) => startsWith(s.title, typed)).slice(0, MAX_SHOWN) : []; // earlier finds stay while they still fit
  return (
    <form ref={form} className="inline-form add-book" onSubmit={submit}>
      <input className="input serif" autoFocus autoComplete="off" placeholder="Title" aria-label="Title" value={title} onChange={(e) => type(e.target.value)} maxLength={200} />
      {shown.length > 0 && (
        <div className="suggestions">
          <span className="label section-label">Suggestions</span>
          {shown.map((s) => (
            <button key={`${s.title}|${s.author}`} type="button" className="row" onClick={() => pick(s)}>
              <span className="row-main">
                <span className="serif lead" style={{ display: "block" }}>{s.title}</span>
                {s.author && <span className="caption" style={{ display: "block" }}>{s.author}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
      {search && shown.length === 0 && status !== "idle" && (
        <p className="caption" role="status">{status === "looking" ? "looking…" : "No suggestions. Just type the author yourself."}</p>
      )}
      <input className="input" autoComplete="off" placeholder="Author" aria-label="Author" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={120} />
      <div className="form-buttons">
        <button className="btn btn-small" disabled={!typed}>add to list</button>
        <button type="button" className="text-btn" onClick={onCancel}>cancel</button>
      </div>
    </form>
  );
}
