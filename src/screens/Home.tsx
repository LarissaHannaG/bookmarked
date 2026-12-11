import { useState, type FormEvent } from "react";
import { BookCover } from "../components/BookCover";
import { Progress } from "../components/Progress";
import { createList, getFriendsReading, getListSummaries } from "../lib/api";
import { go } from "../lib/router";
import { useMe } from "../lib/session";
import { useAsync } from "../lib/useAsync";

export function Home() {
  const me = useMe();
  const lists = useAsync(() => getListSummaries(me.id), [me.id]);
  const friends = useAsync(() => getFriendsReading(me.id), [me.id]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const list = await createList(me.id, name);
      setName("");
      setAdding(false);
      go(`/list/${list.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <main className="screen">
      <div className="top">
        <span className="label">bookmarked</span>
        <nav>
          <a className="label label-link" href="#/stats">stats</a>
          <a className="label label-link" href="#/friends">friends</a>
        </nav>
      </div>
      <h1 className="title">hi {me.display_name.split(" ")[0].toLowerCase()},</h1>

      <section>
        <span className="label section-label">Friends reading now</span>
        {friends.loading && !friends.data && <p className="empty">…</p>}
        {friends.error && <p className="error">{friends.error}</p>}
        {friends.data && friends.data.following === 0 && (
          <a className="empty" href="#/friends" style={{ display: "block" }}>Follow a friend to see what they're reading →</a>
        )}
        {friends.data && friends.data.following > 0 && friends.data.reading.length === 0 && (
          <p className="empty">None of your friends is reading anything right now.</p>
        )}
        {friends.data?.reading.map(({ book, friend }) => (
          <a key={book.id} className="row" href={`#/u/${friend.username}`}>
            <span className="avatar">{friend.display_name[0]}</span>
            <span className="row-main">
              <b style={{ fontWeight: "var(--font-body-strong-weight)" }}>{friend.display_name.split(" ")[0]}</b>
              {" · "}
              <span className="serif">{book.title}</span>
            </span>
            <BookCover color={book.color} width={14} height={20} />
          </a>
        ))}
      </section>

      <section className="section">
        <span className="label section-label">Your lists</span>
        {lists.error && <p className="error">{lists.error}</p>}
        {lists.data && lists.data.length === 0 && !adding && <p className="empty">No lists yet. Start one, like "Literary classics".</p>}
        {lists.data?.map((l) => (
          <a key={l.id} className="list-row" href={`#/list/${l.id}`}>
            <span className="list-row-head">
              <span className="serif lead">{l.name}</span>
              <span className="caption">{l.read} of {l.total}</span>
            </span>
            <Progress read={l.read} total={l.total} label={`${l.name}: ${l.read} of ${l.total} read`} />
          </a>
        ))}
        {adding && (
          <form className="inline-form" onSubmit={add}>
            <input className="input" autoFocus placeholder="List name, e.g. Fun books" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
            {error && <p className="error">{error}</p>}
            <div className="form-buttons">
              <button className="btn btn-small" disabled={!name.trim()}>create list</button>
              <button type="button" className="text-btn" onClick={() => setAdding(false)}>cancel</button>
            </div>
          </form>
        )}
      </section>

      <div className="bottom">
        {!adding && <button className="btn" onClick={() => setAdding(true)}>+ new list</button>}
      </div>
    </main>
  );
}
