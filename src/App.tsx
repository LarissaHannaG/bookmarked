import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getProfile } from "./lib/api";
import { match, useRoute } from "./lib/router";
import { MeContext } from "./lib/session";
import { supabase, supabaseConfigured } from "./lib/supabase";
import type { Profile } from "./lib/types";
import { Auth } from "./screens/Auth";
import { Finish } from "./screens/Finish";
import { FriendProfile } from "./screens/FriendProfile";
import { Friends } from "./screens/Friends";
import { Home } from "./screens/Home";
import { ListPage } from "./screens/ListPage";
import { Stats } from "./screens/Stats";
import { TopThree } from "./screens/TopThree";

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [me, setMe] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return setMe(null);
    getProfile(userId).then(setMe, (e: Error) => setError(e.message));
  }, [userId]);

  if (!supabaseConfigured) {
    return <main className="screen"><h1 className="title">almost,</h1><p>Add the Supabase URL and publishable key to <code>.env.local</code> (see <code>.env.example</code>), then restart <code>npm run dev</code>.</p></main>;
  }
  if (session === undefined) return <main className="screen" />;
  if (!session) return <Auth />;
  if (error) return <main className="screen"><p className="error">{error}</p></main>;
  if (!me) return <main className="screen" />;

  return (
    <MeContext.Provider value={me}>
      <Router />
    </MeContext.Provider>
  );
}

function Router() {
  const route = useRoute();
  let p;
  if ((p = match("/list/:id", route))) return <ListPage key={route} id={p.id} />;
  if ((p = match("/book/:id/finish", route))) return <Finish id={p.id} />;
  if ((p = match("/u/:username", route))) return <FriendProfile username={p.username} />;
  if (route === "/top") return <TopThree />;
  if (route === "/stats") return <Stats />;
  if (route === "/friends") return <Friends />;
  return <Home />;
}
