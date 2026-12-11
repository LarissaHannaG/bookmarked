export type Profile = { id: string; username: string; display_name: string };
export type BookStatus = "to_read" | "read";
export type Book = {
  id: string;
  list_id: string;
  owner_id: string;
  title: string;
  author: string;
  color: number;
  status: BookStatus;
  reading_now: boolean;
  started_at: string | null;
  finished_at: string | null;
  rating: number | null;
  created_at: string;
};
export type List = { id: string; owner_id: string; name: string; created_at: string };
export type ListSummary = List & { total: number; read: number };
export type FriendReading = { book: Pick<Book, "id" | "title" | "author" | "color">; friend: Profile };
