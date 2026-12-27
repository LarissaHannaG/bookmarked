-- bookmarked: top 3 books.
-- Paste into Supabase → SQL Editor → New query, then press Run. Safe to run more than once.
-- It only adds one empty column to profiles. Nothing existing is changed.
alter table public.profiles
  add column if not exists top_books uuid[] not null default '{}' check (cardinality(top_books) <= 3);
