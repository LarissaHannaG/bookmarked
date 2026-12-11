import { useState, type FormEvent } from "react";
import { logIn, signUp } from "../lib/api";

export function Auth() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "login") await logIn(email, password);
      else {
        if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Usernames are 3–20 letters, numbers or _ (lowercase).");
        const { needsConfirmation } = await signUp({ email, password, username, displayName: displayName.trim() || username });
        if (needsConfirmation) {
          setNotice("Almost there: check your email and tap the link, then log in here.");
          setMode("login");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  const signup = mode === "signup";
  return (
    <main className="screen">
      <div className="top"><span className="label">bookmarked</span></div>
      <h1 className="title">{signup ? "make an account," : "welcome back,"}</h1>
      <form className="form" onSubmit={submit}>
        {signup && (
          <>
            <input className="input" placeholder="Your name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" required />
            <input
              className="input"
              placeholder="Username (friends find you by this)"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
              autoCapitalize="none"
              autoComplete="username"
              required
            />
          </>
        )}
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        <input
          className="input"
          type="password"
          placeholder={signup ? "Password (6+ characters)" : "Password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={6}
          required
        />
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <div className="bottom" style={{ paddingTop: "var(--space-lg)" }}>
          <button className="btn" disabled={busy}>{busy ? "one moment…" : signup ? "sign up" : "log in"}</button>
          <button type="button" className="text-btn" onClick={() => { setMode(signup ? "login" : "signup"); setError(""); }}>
            {signup ? "I already have an account" : "new here? make an account"}
          </button>
        </div>
      </form>
    </main>
  );
}
