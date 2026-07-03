-- =============================================================================
-- Our Corkboard — Supabase schema
-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- items: every photo, video, note, drawing, audio, file, and decoration
-- -----------------------------------------------------------------------------
create table if not exists public.items (
  id text primary key,
  type text not null check (type in ('photo','video','note','drawing','audio','file','decoration')),
  x double precision not null default 10,
  y double precision not null default 10,
  w double precision not null default 180,
  h double precision not null default 180,
  rotation double precision not null default 0,
  z integer not null default 1,
  locked boolean not null default false,
  hearts integer not null default 0,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  src text,
  file_name text,
  caption text,

  text text,
  color text,
  font text,
  font_size integer,

  deco text check (deco in ('emoji','tape')),
  emoji text,
  tape_color text,

  memory_date date,
  location text,
  lat double precision,
  lng double precision,
  mood text,
  description text,

  reveal_date date
);

create index if not exists items_created_at_idx on public.items (created_at);
create index if not exists items_memory_date_idx on public.items (memory_date);

-- -----------------------------------------------------------------------------
-- settings: a single row (id = 1) holding shared board-wide settings
-- -----------------------------------------------------------------------------
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  love_date date,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- bucket_items: shared bucket list
-- -----------------------------------------------------------------------------
create table if not exists public.bucket_items (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- countdowns: trips, birthdays, anniversaries
-- -----------------------------------------------------------------------------
create table if not exists public.countdowns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  emoji text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- love_notes: pool of notes the daily-note widget rotates through
-- -----------------------------------------------------------------------------
create table if not exists public.love_notes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- playlist_tracks: YouTube links + uploaded mp3s
-- -----------------------------------------------------------------------------
create table if not exists public.playlist_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('youtube','audio')),
  url text not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- journal_entries: shared diary
-- -----------------------------------------------------------------------------
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  entry text not null,
  mood text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- mood_log: one mood per author per day
-- -----------------------------------------------------------------------------
create table if not exists public.mood_log (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null,
  author text not null,
  emoji text not null,
  unique (entry_date, author)
);

-- =============================================================================
-- Row Level Security
--
-- IMPORTANT SECURITY NOTE:
-- This app does not use Supabase Auth — access is gated by a single shared
-- password at the Next.js layer (see middleware.ts), not by Postgres roles.
-- Realtime + the browser client both use the public "anon" key, so these
-- policies intentionally allow the anon role full access. This is a
-- reasonable tradeoff for a small private two-person tool, but it does mean
-- anyone who obtains your anon key could read/write data directly, bypassing
-- the password screen. Keep your repo private and don't commit real
-- credentials. See the README for a note on hardening this further.
-- =============================================================================

alter table public.items enable row level security;
alter table public.settings enable row level security;
alter table public.bucket_items enable row level security;
alter table public.countdowns enable row level security;
alter table public.love_notes enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.journal_entries enable row level security;
alter table public.mood_log enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['items','settings','bucket_items','countdowns','love_notes','playlist_tracks','journal_entries','mood_log']
  loop
    execute format('drop policy if exists "allow all for anon" on public.%I', t);
    execute format(
      'create policy "allow all for anon" on public.%I for all to anon, authenticated using (true) with check (true)',
      t
    );
  end loop;
end $$;

-- =============================================================================
-- Realtime: add tables to the supabase_realtime publication
-- Wrapped so this is safe to re-run — a plain "ALTER PUBLICATION ... ADD
-- TABLE" errors (and can abort the whole script) if the table is already a
-- member, which happens if this file is ever run more than once.
-- =============================================================================
do $$
declare
  t text;
begin
  foreach t in array array['items','settings','bucket_items','countdowns','love_notes','playlist_tracks','journal_entries','mood_log']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
