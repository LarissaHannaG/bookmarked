-- bookmarked: database setup.
-- Paste all of this into Supabase → SQL Editor → New query, then press Run. Safe to run once on a new project.

-- ---------- Profiles (one per account) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Make a profile automatically when someone signs up
-- (the app sends username + display_name as sign-up metadata).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'username')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Lists ----------
create table public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);
create index on public.lists (owner_id);

-- ---------- Books (each book lives in one list) ----------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  author text not null default '' check (char_length(author) <= 120),
  color smallint not null check (color between 0 and 5),       -- index into tokens.books
  status text not null default 'to_read' check (status in ('to_read', 'read')),
  reading_now boolean not null default false,
  started_at timestamptz,                                         -- set when marked "reading now"
  finished_at timestamptz,                                        -- set when marked read
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now()
);
create index on public.books (list_id);
create index on public.books (owner_id, finished_at);
-- Only one "reading now" book per person.
create unique index one_reading_now_per_user on public.books (owner_id) where reading_now;

-- ---------- Follows ----------
create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- ---------- Who can see and change what ----------
-- v1: everything is visible to any signed-in user (all lists are public to friends),
-- but you can only change your own things.
alter table public.profiles enable row level security;
alter table public.lists    enable row level security;
alter table public.books    enable row level security;
alter table public.follows  enable row level security;

create policy "signed-in users can read profiles" on public.profiles
  for select to authenticated using (true);
create policy "update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "signed-in users can read lists" on public.lists
  for select to authenticated using (true);
create policy "manage own lists" on public.lists
  for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "signed-in users can read books" on public.books
  for select to authenticated using (true);
create policy "manage own books" on public.books
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.lists l where l.id = list_id and l.owner_id = (select auth.uid()))
  );

create policy "signed-in users can read follows" on public.follows
  for select to authenticated using (true);
create policy "follow as yourself" on public.follows
  for insert to authenticated with check (follower_id = (select auth.uid()));
create policy "unfollow as yourself" on public.follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- ---------- A finished book is never "reading now" (also in fix-reading-now.sql) ----------
create or replace function public.clear_reading_now_when_read() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'read' then new.reading_now := false; end if;
  return new;
end;
$$;
create trigger clear_reading_now_when_read
  before insert or update on public.books
  for each row execute function public.clear_reading_now_when_read();
