import { tokens } from "../../design/tokens";
import { supabase } from "./supabase";
import type { Book, FriendReading, List, ListSummary, Profile } from "./types";

type Res<T> = { data: T | null; error: { message: string } | null };
function must<T>(r: Res<T>): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

const BOOK_FIELDS = "id,list_id,owner_id,title,author,color,status,reading_now,started_at,finished_at,rating,created_at";

// ---------- auth ----------
export async function signUp(input: { email: string; password: string; username: string; displayName: string }) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { username: input.username.toLowerCase(), display_name: input.displayName } },
  });
  if (error) {
    if (/database error/i.test(error.message)) throw new Error("That username is probably taken. Try another one.");
    throw error;
  }
  return { needsConfirmation: !data.session };
}

export async function logIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function logOut() {
  window.location.hash = "/";
  await supabase.auth.signOut();
}

// ---------- profiles ----------
export async function getProfile(id: string): Promise<Profile> {
  return must(await supabase.from("profiles").select("id,username,display_name").eq("id", id).single());
}

export async function getProfileByUsername(username: string): Promise<Profile> {
  return must(await supabase.from("profiles").select("id,username,display_name").eq("username", username).single());
}

export async function searchProfiles(q: string, excludeId: string): Promise<Profile[]> {
  const term = q.trim().replace(/[%,()]/g, "");
  if (!term) return [];
  return must(
    await supabase
      .from("profiles")
      .select("id,username,display_name")
      .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`)
      .neq("id", excludeId)
      .limit(10),
  );
}

// ---------- lists ----------
export async function getListSummaries(ownerId: string): Promise<ListSummary[]> {
  const rows = must(
    await supabase.from("lists").select("id,owner_id,name,created_at,books(status)").eq("owner_id", ownerId).order("created_at"),
  ) as (List & { books: { status: string }[] })[];
  return rows.map(({ books, ...l }) => ({ ...l, total: books.length, read: books.filter((b) => b.status === "read").length }));
}

export async function getList(id: string): Promise<List & { owner: Profile }> {
  return must(
    await supabase.from("lists").select("id,owner_id,name,created_at,owner:profiles(id,username,display_name)").eq("id", id).single(),
  ) as unknown as List & { owner: Profile };
}

export async function createList(ownerId: string, name: string): Promise<List> {
  return must(await supabase.from("lists").insert({ owner_id: ownerId, name: name.trim() }).select().single());
}

export async function deleteList(id: string) {
  must(await supabase.from("lists").delete().eq("id", id));
}

// ---------- books ----------
export async function getBooks(listId: string): Promise<Book[]> {
  return must(await supabase.from("books").select(BOOK_FIELDS).eq("list_id", listId).order("created_at"));
}

export async function getBook(id: string): Promise<Book> {
  return must(await supabase.from("books").select(BOOK_FIELDS).eq("id", id).single());
}

/** New books get a random colour, never the same as the book added just before. */
export async function addBook(ownerId: string, listId: string, title: string, author: string, prevColor?: number) {
  const n = tokens.books.length;
  let color = Math.floor(Math.random() * n);
  if (prevColor !== undefined && n > 1 && color === prevColor) color = (color + 1 + Math.floor(Math.random() * (n - 1))) % n;
  must(await supabase.from("books").insert({ owner_id: ownerId, list_id: listId, title: title.trim(), author: author.trim(), color }));
}

/** Several books can be "reading now". Picking one up again keeps its first start date. */
export async function setReadingNow(book: Book) {
  must(
    await supabase
      .from("books")
      .update({ reading_now: true, started_at: book.started_at ?? new Date().toISOString() })
      .eq("id", book.id),
  );
}

export async function stopReading(book: Book) {
  must(await supabase.from("books").update({ reading_now: false }).eq("id", book.id));
}

/** finishedAt is the chosen finishing date as an ISO timestamp. */
export async function finishBook(id: string, rating: number, finishedAt: string) {
  must(
    await supabase
      .from("books")
      .update({ status: "read", reading_now: false, finished_at: finishedAt, rating })
      .eq("id", id),
  );
}

/** Also forgets the start date (reading it again begins at day 1) and takes it out of the top 3. */
export async function moveBackToRead({ id, owner_id }: Book) {
  must(await supabase.from("books").update({ status: "to_read", reading_now: false, started_at: null, finished_at: null, rating: null }).eq("id", id));
  const top = await getTopIds(owner_id);
  if (top.includes(id)) await saveTopBooks(owner_id, top.filter((t) => t !== id));
}

export async function deleteBook(id: string) {
  must(await supabase.from("books").delete().eq("id", id));
}

/** Everything someone is reading now, the longest-running book first. */
export async function getReadingNow(ownerId: string): Promise<Book[]> {
  return must(
    await supabase.from("books").select(BOOK_FIELDS).eq("owner_id", ownerId).eq("reading_now", true).eq("status", "to_read").order("started_at"),
  );
}

export async function getFinishedBooks(ownerId: string): Promise<Book[]> {
  return must(
    await supabase
      .from("books")
      .select(BOOK_FIELDS)
      .eq("owner_id", ownerId)
      .eq("status", "read")
      .not("finished_at", "is", null)
      .order("finished_at", { ascending: false }),
  );
}

// ---------- top 3 ----------
let saving: Promise<unknown> = Promise.resolve(); // quick taps save one after the other, and reads wait for them

async function getTopIds(ownerId: string): Promise<string[]> {
  await saving.catch(() => {});
  return (must(await supabase.from("profiles").select("top_books").eq("id", ownerId).single()) as { top_books: string[] }).top_books;
}

/** Someone's top 3 in their order. Skips books that were deleted or are no longer read. */
export async function getTopBooks(ownerId: string): Promise<Book[]> {
  const ids = await getTopIds(ownerId);
  if (ids.length === 0) return [];
  const books: Book[] = must(await supabase.from("books").select(BOOK_FIELDS).in("id", ids).eq("owner_id", ownerId).eq("status", "read"));
  return books.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export function saveTopBooks(ownerId: string, ids: string[]): Promise<void> {
  const save = saving.catch(() => {}).then(async () => {
    must(await supabase.from("profiles").update({ top_books: ids }).eq("id", ownerId));
  });
  saving = save;
  return save;
}

// ---------- friends ----------
export async function getFollowing(userId: string): Promise<Profile[]> {
  const rows = must(
    await supabase
      .from("follows")
      .select("following:profiles!follows_following_id_fkey(id,username,display_name)")
      .eq("follower_id", userId),
  ) as unknown as { following: Profile }[];
  return rows.map((r) => r.following).sort((a, b) => a.display_name.localeCompare(b.display_name));
}

export async function follow(me: string, other: string) {
  must(await supabase.from("follows").insert({ follower_id: me, following_id: other }));
}

export async function unfollow(me: string, other: string) {
  must(await supabase.from("follows").delete().eq("follower_id", me).eq("following_id", other));
}

export async function getFriendsReading(userId: string): Promise<{ following: number; reading: FriendReading[] }> {
  const friends = await getFollowing(userId);
  if (friends.length === 0) return { following: 0, reading: [] };
  const books = must(
    await supabase
      .from("books")
      .select("id,title,started_at,owner_id")
      .in("owner_id", friends.map((f) => f.id))
      .eq("reading_now", true)
      .eq("status", "to_read")
      .order("started_at"),
  ) as (FriendReading["book"] & { owner_id: string })[];
  const byId = new Map(friends.map((f) => [f.id, f]));
  return {
    following: friends.length,
    reading: books.map(({ owner_id, ...book }) => ({ book, friend: byId.get(owner_id)! })).sort((a, b) => a.friend.display_name.localeCompare(b.friend.display_name) || a.friend.id.localeCompare(b.friend.id)),
  };
}
