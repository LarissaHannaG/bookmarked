-- bookmarked: extra demo books for the two test accounts (tess_test, milo_test).
-- Paste into Supabase → SQL Editor → New query, then press Run. Run it once.
-- Everything here belongs to the test accounts, so deleting them later removes it all.

create or replace function pg_temp.add_book(
  p_list uuid, p_owner uuid, p_title text, p_author text, p_color int,
  p_rating int default null, p_started date default null, p_finished date default null, p_now boolean default false
) returns void language sql as $$
  insert into public.books (list_id, owner_id, title, author, color, status, reading_now, started_at, finished_at, rating)
  values (p_list, p_owner, p_title, p_author, p_color,
          case when p_finished is null then 'to_read' else 'read' end,
          p_now, p_started + time '12:00', p_finished + time '12:00', p_rating);
$$;

do $$
declare
  tess uuid := (select id from public.profiles where username = 'tess_test');
  milo uuid := (select id from public.profiles where username = 'milo_test');
  l uuid;
begin
  if tess is null or milo is null then raise exception 'Test accounts not found'; end if;
  if exists (select 1 from public.lists where owner_id = tess and name = 'Cosy mysteries') then
    raise exception 'Demo books are already there, nothing to do';
  end if;

  -- Only one "reading now" per person: clear the old ones first.
  update public.books set reading_now = false where owner_id in (tess, milo);

  -- ---------- Tess ----------
  select id into l from public.lists where owner_id = tess and name ilike 'literary classics' limit 1;
  if l is null then insert into public.lists (owner_id, name) values (tess, 'Literary classics') returning id into l; end if;
  perform pg_temp.add_book(l, tess, 'Pride and Prejudice', 'Jane Austen', 4, 5, '2026-02-02', '2026-02-16');
  perform pg_temp.add_book(l, tess, 'The Great Gatsby', 'F. Scott Fitzgerald', 3, 3, '2026-05-10', '2026-05-15');
  perform pg_temp.add_book(l, tess, 'Jane Eyre', 'Charlotte Brontë', 5);
  perform pg_temp.add_book(l, tess, 'Anna Karenina', 'Leo Tolstoy', 0);
  perform pg_temp.add_book(l, tess, 'Mrs Dalloway', 'Virginia Woolf', 1);

  insert into public.lists (owner_id, name) values (tess, 'Cosy mysteries') returning id into l;
  perform pg_temp.add_book(l, tess, 'The Thursday Murder Club', 'Richard Osman', 1, 4, '2026-01-05', '2026-01-14');
  perform pg_temp.add_book(l, tess, 'Death on the Nile', 'Agatha Christie', 2, 3, '2026-03-01', '2026-03-09');
  perform pg_temp.add_book(l, tess, 'Magpie Murders', 'Anthony Horowitz', 0, 4, '2026-07-12', '2026-07-24');
  perform pg_temp.add_book(l, tess, 'The Maid', 'Nita Prose', 4);

  insert into public.lists (owner_id, name) values (tess, 'Summer reads') returning id into l;
  perform pg_temp.add_book(l, tess, 'Beach Read', 'Emily Henry', 3, 4, '2026-06-20', '2026-06-27');
  perform pg_temp.add_book(l, tess, 'The Seven Husbands of Evelyn Hugo', 'Taylor Jenkins Reid', 4, 5, '2026-08-01', '2026-08-10');
  perform pg_temp.add_book(l, tess, 'Tomorrow, and Tomorrow, and Tomorrow', 'Gabrielle Zevin', 5, 4, '2026-09-14', '2026-10-02');
  perform pg_temp.add_book(l, tess, 'Lessons in Chemistry', 'Bonnie Garmus', 1, null, (current_date - 6), null, true);
  perform pg_temp.add_book(l, tess, 'Normal People', 'Sally Rooney', 0);

  -- ---------- Milo ----------
  select id into l from public.lists where owner_id = milo and name ilike 'fun books' limit 1;
  if l is null then insert into public.lists (owner_id, name) values (milo, 'Fun books') returning id into l; end if;
  update public.books set reading_now = true, started_at = coalesce(started_at, now() - interval '4 days')
    where list_id = l and title ilike 'the hobbit';
  perform pg_temp.add_book(l, milo, 'Good Omens', 'Terry Pratchett & Neil Gaiman', 5, 5, '2026-03-03', '2026-03-12');
  perform pg_temp.add_book(l, milo, 'The Hitchhiker''s Guide to the Galaxy', 'Douglas Adams', 1, 4, '2026-04-18', '2026-04-22');
  perform pg_temp.add_book(l, milo, 'Guards! Guards!', 'Terry Pratchett', 0);
  perform pg_temp.add_book(l, milo, 'Project Hail Mary', 'Andy Weir', 3);

  insert into public.lists (owner_id, name) values (milo, 'Sci-fi') returning id into l;
  perform pg_temp.add_book(l, milo, 'Dune', 'Frank Herbert', 2, 4, '2026-01-08', '2026-02-01');
  perform pg_temp.add_book(l, milo, 'The Martian', 'Andy Weir', 0, 5, '2026-05-02', '2026-05-09');
  perform pg_temp.add_book(l, milo, 'Klara and the Sun', 'Kazuo Ishiguro', 5, 2, '2026-08-15', '2026-08-30');
  perform pg_temp.add_book(l, milo, 'Children of Time', 'Adrian Tchaikovsky', 1);

  insert into public.lists (owner_id, name) values (milo, 'Non-fiction') returning id into l;
  perform pg_temp.add_book(l, milo, 'Sapiens', 'Yuval Noah Harari', 4, 3, '2026-06-01', '2026-06-25');
  perform pg_temp.add_book(l, milo, 'Atomic Habits', 'James Clear', 3, 2, '2026-10-05', '2026-10-12');
  perform pg_temp.add_book(l, milo, 'Educated', 'Tara Westover', 2);

  -- Friends both ways, so each sees the other reading on the start page.
  insert into public.follows (follower_id, following_id) values (tess, milo), (milo, tess) on conflict do nothing;
end $$;
