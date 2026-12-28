export type Suggestion = { title: string; author: string };

type Doc = { title: string; author_name?: string[]; readinglog_count?: number };

export const MIN_LETTERS = 3;
const TIMEOUT = 10_000; // ms: some searches really take this long
const cache = new Map<string, Suggestion[]>();

/** Lowercase words without accents or punctuation, so "The Handmaid's" and "the handmaids" compare equal. */
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}'’]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Does the title start with what was typed? A leading "the", "der"… may be left out. */
export function startsWith(title: string, typed: string) {
  const t = plain(title);
  const q = plain(typed);
  return t.startsWith(q) || t.replace(/^(the|an?|der|die|das|ein|eine) /, "").startsWith(q);
}

/**
 * Titles starting with what was typed, most popular first, from Open Library's free catalogue.
 * The form narrows them down to exactly what is typed by then.
 * Its own ranking is poor for half-typed titles, so fetch plenty and sort here.
 */
export async function suggestBooks(typed: string, signal: AbortSignal): Promise<Suggestion[]> {
  const words = typed.toLowerCase().replace(/[^\p{L}\p{M}\p{N}'’]+/gu, " ").trim().replace(/ .$/u, ""); // a lone last letter makes the search very slow
  const known = cache.get(words);
  if (known) return known;

  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("q", `title:(${words}) OR title:(${words}*)`);
  url.searchParams.set("fields", "title,author_name,readinglog_count");
  url.searchParams.set("limit", "50");
  const { docs } = await load(url, signal);

  const seen = new Set<string>();
  const found = docs
    .filter((d) => startsWith(d.title, words))
    .sort((a, b) => (b.readinglog_count ?? 0) - (a.readinglog_count ?? 0))
    .map((d) => ({ title: d.title.slice(0, 200), author: (d.author_name?.[0] ?? "").slice(0, 120) }))
    .filter((s) => {
      const key = `${plain(s.title)}|${plain(s.author)}`;
      return !seen.has(key) && seen.add(key);
    });
  cache.set(words, found);
  return found;
}

async function load(url: URL, signal: AbortSignal): Promise<{ docs: Doc[] }> {
  const stop = new AbortController();
  const abort = () => stop.abort();
  const timer = setTimeout(abort, TIMEOUT);
  signal.addEventListener("abort", abort);
  try {
    const res = await fetch(url, { signal: stop.signal });
    if (!res.ok) throw new Error(`Open Library: ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
