import { BookInfo } from "../components/BookInfo";
import { Progress } from "../components/Progress";
import { getListSummaries, getProfileByUsername, getReadingNow, getTopBooks } from "../lib/api";
import { readingDay } from "../lib/days";
import { useAsync } from "../lib/useAsync";

export function FriendProfile({ username }: { username: string }) {
  const data = useAsync(async () => {
    const profile = await getProfileByUsername(username);
    const [lists, reading, top] = await Promise.all([getListSummaries(profile.id), getReadingNow(profile.id), getTopBooks(profile.id)]);
    return { profile, lists, reading, top };
  }, [username]);

  if (data.error) return <main className="screen"><a className="label label-link" href="#/">‹ your lists</a><p className="error">{data.error}</p></main>;
  if (!data.data) return <main className="screen" />;
  const { profile, lists, reading, top } = data.data;
  const first = profile.display_name.split(" ")[0].toLowerCase();

  return (
    <main className="screen">
      <div className="top"><a className="label label-link" href="#/">‹ your lists</a><span className="label">@{profile.username}</span></div>
      <h1 className="title">{first}'s books</h1>
      {top.length > 0 && (
        <section>
          <span className="label section-label">{first}'s top 3</span>
          {top.map((b, i) => (
            <a key={b.id} className="row" href={`#/list/${b.list_id}?tab=read`}>
              <span className="serif num">{i + 1}</span>
              <BookInfo book={b} />
            </a>
          ))}
        </section>
      )}
      <section className={top.length > 0 ? "section" : undefined}>
        <span className="label section-label">Reading now</span>
        {reading.length === 0 && <p className="empty">Nothing right now.</p>}
        {reading.map((b) => (
          <a key={b.id} className="row" href={`#/list/${b.list_id}`}><BookInfo book={b} end={readingDay(b.started_at)} /></a>
        ))}
      </section>
      <section className="section">
        <span className="label section-label">{first}'s lists</span>
        {lists.length === 0 && <p className="empty">No lists yet.</p>}
        {lists.map((l) => (
          <a key={l.id} className="list-row" href={`#/list/${l.id}`}>
            <span className="list-row-head">
              <span className="serif lead">{l.name}</span>
              <span className="caption">{l.read} of {l.total}</span>
            </span>
            <Progress read={l.read} total={l.total} label={`${l.name}: ${l.read} of ${l.total} read`} />
          </a>
        ))}
      </section>
    </main>
  );
}
