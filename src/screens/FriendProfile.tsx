import { BookCover } from "../components/BookCover";
import { Progress } from "../components/Progress";
import { getListSummaries, getProfileByUsername, getReadingNow } from "../lib/api";
import { useAsync } from "../lib/useAsync";

export function FriendProfile({ username }: { username: string }) {
  const data = useAsync(async () => {
    const profile = await getProfileByUsername(username);
    const [lists, reading] = await Promise.all([getListSummaries(profile.id), getReadingNow(profile.id)]);
    return { profile, lists, reading };
  }, [username]);

  if (data.error) return <main className="screen"><a className="label label-link" href="#/friends">‹ friends</a><p className="error">{data.error}</p></main>;
  if (!data.data) return <main className="screen" />;
  const { profile, lists, reading } = data.data;
  const first = profile.display_name.split(" ")[0].toLowerCase();

  return (
    <main className="screen">
      <div className="top"><a className="label label-link" href="#/friends">‹ friends</a><span className="label">@{profile.username}</span></div>
      <h1 className="title">{first}'s books</h1>
      <section>
        <span className="label section-label">Reading now</span>
        {reading ? (
          <a className="row" href={`#/list/${reading.list_id}`}>
            <BookCover color={reading.color} />
            <span className="row-main">
              <span className="serif lead" style={{ display: "block" }}>{reading.title}</span>
              {reading.author && <span className="caption">{reading.author}</span>}
            </span>
          </a>
        ) : (
          <p className="empty">Nothing right now.</p>
        )}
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
