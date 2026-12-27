import { useState } from "react";
import { BookCover } from "../components/BookCover";
import { Stars } from "../components/Stars";
import { finishBook, getBook } from "../lib/api";
import { RATINGS } from "../lib/ratings";
import { go } from "../lib/router";
import { useAsync } from "../lib/useAsync";

const DAY = 86_400_000;

/** "YYYY-MM-DD" for a date, in the phone's own time zone. */
function toDateInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The finishing moment: step 1 a playful 1–5 rating, step 2 the date you finished (today by default). */
export function Finish({ id }: { id: string }) {
  const book = useAsync(() => getBook(id), [id]);
  const [step, setStep] = useState<"rating" | "date">("rating");
  const [rating, setRating] = useState<number | null>(null);
  const today = toDateInput(new Date());
  const [date, setDate] = useState(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (book.error) return <main className="screen"><p className="error">{book.error}</p></main>;
  if (!book.data) return <main className="screen" />;
  const b = book.data;
  const startDay = b.started_at ? toDateInput(new Date(b.started_at)) : undefined;
  // Noon local time, so the stored day never shifts across time zones.
  const finishedAt = date ? new Date(`${date}T12:00:00`) : null;
  const days =
    b.started_at && finishedAt ? Math.max(1, Math.round((finishedAt.getTime() - new Date(`${startDay}T12:00:00`).getTime()) / DAY)) : null;
  const dateValid = Boolean(date) && date <= today && (!startDay || date >= startDay);

  async function save() {
    if (!rating || !finishedAt || !dateValid) return;
    setBusy(true);
    try {
      await finishBook(id, rating, finishedAt.toISOString());
      go(`/list/${b.list_id}?tab=read`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <main className="screen">
      <div className="top">
        {step === "rating" ? (
          <a className="label label-link" href={`#/list/${b.list_id}`}>‹ not yet</a>
        ) : (
          <button className="label label-link" onClick={() => setStep("rating")}>‹ rating</button>
        )}
        <span className="label">{step === "rating" ? "1 / 2" : "2 / 2"}</span>
      </div>
      <div style={{ marginTop: "var(--space-lg)" }}><BookCover color={b.color} width={44} height={64} /></div>
      <h1 className="title">you finished {b.title}.</h1>

      {step === "rating" ? (
        <>
          <span className="label section-label">How was it?</span>
          <div className={rating ? "ratings picked" : "ratings"} role="radiogroup" aria-label="Rating">
            {RATINGS.map((label, i) => (
              <button key={label} className="rating" role="radio" aria-checked={rating === i + 1} onClick={() => setRating(i + 1)}>
                <Stars rating={i + 1} size="md" />
                <span className="serif lead">{label}</span>
              </button>
            ))}
          </div>
          <div className="bottom">
            <button className="btn" disabled={!rating} onClick={() => setStep("date")}>next</button>
          </div>
        </>
      ) : (
        <>
          <label className="label section-label" htmlFor="finished-on">When did you finish it?</label>
          <input
            id="finished-on"
            className="input serif lead"
            type="date"
            value={date}
            min={startDay}
            max={today}
            onChange={(e) => setDate(e.target.value)}
          />
          <p className="caption" style={{ marginTop: "var(--space-sm)" }}>
            {!date
              ? "Pick a date."
              : date > today
                ? "That's in the future."
                : startDay && date < startDay
                  ? "That's before you started it."
                  : date === today
                    ? `Today${days ? ` · ${days} ${days === 1 ? "day" : "days"} of reading` : ""}`
                    : days
                      ? `${days} ${days === 1 ? "day" : "days"} of reading`
                      : ""}
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="bottom">
            <button className="btn" disabled={!dateValid || busy} onClick={save}>{busy ? "saving…" : "mark as read"}</button>
          </div>
        </>
      )}
    </main>
  );
}
