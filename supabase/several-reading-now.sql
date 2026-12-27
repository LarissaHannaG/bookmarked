-- bookmarked: allow several "reading now" books per person.
-- Paste into Supabase → SQL Editor → New query, then press Run. Safe to run more than once.
-- It only removes the old "one book at a time" rule. No books are changed.
drop index if exists public.one_reading_now_per_user;
