-- bookmarked: a finished book is never "reading now".
-- Paste into Supabase → SQL Editor → New query, then press Run. Safe to run more than once.

-- 1. Tidy up books that are read but still marked as reading now.
update public.books set reading_now = false where status = 'read' and reading_now;

-- 2. From now on the database clears it automatically whenever a book is (or becomes) read.
create or replace function public.clear_reading_now_when_read() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'read' then new.reading_now := false; end if;
  return new;
end;
$$;

drop trigger if exists clear_reading_now_when_read on public.books;
create trigger clear_reading_now_when_read
  before insert or update on public.books
  for each row execute function public.clear_reading_now_when_read();
