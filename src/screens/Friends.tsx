import { useState } from "react";
import { follow, getFollowing, logOut, searchProfiles, unfollow } from "../lib/api";
import { useMe } from "../lib/session";
import type { Profile } from "../lib/types";
import { useAsync } from "../lib/useAsync";

export function Friends() {
  const me = useMe();
  const following = useAsync(() => getFollowing(me.id), [me.id]);
  const [q, setQ] = useState("");
  const results = useAsync(() => searchProfiles(q, me.id), [q, me.id]);
  const [error, setError] = useState("");
  const followingIds = new Set((following.data ?? []).map((p) => p.id));

  async function toggle(p: Profile) {
    setError("");
    try {
      if (followingIds.has(p.id)) await unfollow(me.id, p.id);
      else {
        await follow(me.id, p.id);
        setQ(""); // done searching: clear the results, the friend now shows under "You follow"
      }
      following.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  const row = (p: Profile) => (
    <div key={p.id} className="row">
      <span className="avatar">{p.display_name[0]}</span>
      <a className="row-main" href={`#/u/${p.username}`}>
        <span className="serif lead" style={{ display: "block" }}>{p.display_name}</span>
        <span className="caption">@{p.username}</span>
      </a>
      <button className="btn btn-small row-end" onClick={() => toggle(p)}>{followingIds.has(p.id) ? "following" : "follow"}</button>
    </div>
  );

  return (
    <main className="screen">
      <div className="top"><a className="label label-link" href="#/">‹ your lists</a></div>
      <h1 className="title">friends</h1>
      <input className="input" type="search" placeholder="Find someone by name or username" value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="none" />
      {q.trim() && (
        <section className="section">
          <span className="label section-label">Results</span>
          {results.data?.length === 0 && <p className="empty">No one found. Ask them for their username.</p>}
          {results.data?.map(row)}
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <section className="section">
        <span className="label section-label">You follow</span>
        {following.data?.length === 0 && <p className="empty">No one yet. Search for a friend above.</p>}
        {following.data?.map(row)}
      </section>
      <div className="bottom">
        <p className="caption">You're @{me.username}. Friends can find you by that.</p>
        <button className="text-btn" onClick={() => logOut()}>log out</button>
      </div>
    </main>
  );
}
