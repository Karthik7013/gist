-- Gist: Supabase schema (v1)
-- Run in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run on an empty project. Review before running on one with data.
-- This file matches the live "gist" project, including the security hardening in section 6.

-- =========================================================
-- 1. Reference tables
-- =========================================================

create table public.categories (
  id    serial primary key,
  name  text not null unique,
  slug  text not null unique
);

create table public.sources (
  id        serial primary key,
  name      text not null unique,      -- e.g. Wikipedia
  license   text not null,             -- e.g. CC BY-SA 4.0
  base_url  text not null
);

insert into public.categories (name, slug) values
  ('Science', 'science'),
  ('Health', 'health'),
  ('Life', 'life'),
  ('History', 'history'),
  ('Nature', 'nature'),
  ('Space', 'space'),
  ('Technology', 'technology');

insert into public.sources (name, license, base_url) values
  ('Wikipedia', 'CC BY-SA 4.0', 'https://en.wikipedia.org'),
  ('NASA', 'Public domain (check per item)', 'https://www.nasa.gov');

-- =========================================================
-- 2. Summaries
-- =========================================================

create table public.summaries (
  id            bigserial primary key,
  slug          text not null unique,
  title         text not null,
  hook          text not null,
  body          text not null,                 -- paragraphs separated by blank lines
  key_points    text[] not null default '{}',
  category_id   int references public.categories(id),
  source_id     int not null references public.sources(id),
  source_title  text not null,
  source_url    text not null unique,          -- one summary per source article
  license       text not null,
  author        text,
  image_url     text,
  image_credit  text,
  status        text not null default 'draft'
                check (status in ('draft', 'published', 'rejected', 'unpublished')),
  generated_by  text not null default 'batch' check (generated_by in ('batch', 'live')),
  like_count    int not null default 0,
  created_at    timestamptz not null default now(),
  published_at  timestamptz,
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(hook, '')),  'B') ||
    setweight(to_tsvector('english', coalesce(body, '')),  'C')
  ) stored
);

create index summaries_search_idx on public.summaries using gin (search_vector);
create index summaries_feed_idx   on public.summaries (status, category_id, published_at desc);

-- =========================================================
-- 3. User data (tied to Supabase Auth users)
-- =========================================================

create table public.user_interests (
  user_id     uuid not null references auth.users(id) on delete cascade,
  category_id int  not null references public.categories(id) on delete cascade,
  primary key (user_id, category_id)
);

create table public.bookmarks (
  user_id    uuid   not null references auth.users(id) on delete cascade,
  summary_id bigint not null references public.summaries(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, summary_id)
);

create table public.likes (
  user_id    uuid   not null references auth.users(id) on delete cascade,
  summary_id bigint not null references public.summaries(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, summary_id)
);

create table public.reading_events (
  id         bigserial primary key,
  user_id    uuid   not null references auth.users(id) on delete cascade,
  summary_id bigint not null references public.summaries(id) on delete cascade,
  opened_at  timestamptz not null default now(),
  finished   boolean not null default false
);

create index reading_events_user_idx on public.reading_events (user_id, opened_at desc);

-- =========================================================
-- 4. Reports, requested topics, usage log
-- =========================================================

create table public.reports (
  id         bigserial primary key,
  summary_id bigint not null references public.summaries(id) on delete cascade,
  reason     text not null check (char_length(reason) <= 500),
  created_at timestamptz not null default now()
);

create table public.requested_topics (
  term              text primary key,            -- normalized lowercase search term
  request_count     int  not null default 1,
  last_requested_at timestamptz not null default now()
);

create table public.usage_log (
  day      date not null default current_date,
  provider text not null,                        -- e.g. gemini, groq
  kind     text not null,                        -- batch, live, verify
  calls    int  not null default 0,
  primary key (day, provider, kind)
);

-- =========================================================
-- 5. Triggers
-- =========================================================

-- Keep like_count in sync
create or replace function public.sync_like_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update summaries set like_count = like_count + 1 where id = new.summary_id;
  elsif tg_op = 'DELETE' then
    update summaries set like_count = greatest(like_count - 1, 0) where id = old.summary_id;
  end if;
  return null;
end $$;

create trigger likes_sync_count
after insert or delete on public.likes
for each row execute function public.sync_like_count();

-- Auto-unpublish a summary after 5 reports (change the number as you like)
create or replace function public.auto_unpublish_reported() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from reports where summary_id = new.summary_id) >= 5 then
    update summaries set status = 'unpublished'
    where id = new.summary_id and status = 'published';
  end if;
  return null;
end $$;

create trigger reports_auto_unpublish
after insert on public.reports
for each row execute function public.auto_unpublish_reported();

-- =========================================================
-- 6. Functions (with security hardening)
-- =========================================================

-- Full-text search over published summaries (runs with the caller's permissions)
create or replace function public.search_summaries(q text, lim int default 20)
returns setof public.summaries
language sql stable set search_path = public as $$
  select s.*
  from public.summaries s
  where s.status = 'published'
    and s.search_vector @@ websearch_to_tsquery('english', q)
  order by ts_rank(s.search_vector, websearch_to_tsquery('english', q)) desc
  limit least(lim, 50);
$$;

-- Save a search term that could not be answered (queue for the next batch)
create or replace function public.request_topic(p_term text) returns void
language plpgsql security definer set search_path = public as $$
declare t text := lower(trim(p_term));
begin
  if char_length(t) < 2 or char_length(t) > 100 then return; end if;
  insert into requested_topics (term) values (t)
  on conflict (term) do update
    set request_count = requested_topics.request_count + 1,
        last_requested_at = now();
end $$;

-- Count AI calls (server only)
create or replace function public.increment_usage(p_provider text, p_kind text, p_calls int default 1) returns int
language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if p_calls <= 0 then
    raise exception 'p_calls must be positive';
  end if;

  insert into usage_log (day, provider, kind, calls) values (current_date, p_provider, p_kind, p_calls)
  on conflict (day, provider, kind) do update set calls = usage_log.calls + p_calls;
  select coalesce(sum(calls), 0) into total from usage_log where day = current_date and provider = p_provider;
  return total;
end $$;

-- Function permissions:
--  * increment_usage is server-only (service role)
--  * trigger functions must not be callable through the API
--  * request_topic is intentionally public so guests can queue unanswered searches
drop function if exists public.increment_usage(text, text);
revoke execute on function public.increment_usage(text, text, int) from public, anon, authenticated;
grant execute on function public.increment_usage(text, text, int) to service_role;
revoke execute on function public.auto_unpublish_reported()   from public, anon, authenticated;
revoke execute on function public.sync_like_count()           from public, anon, authenticated;
grant  execute on function public.request_topic(text) to anon, authenticated;

-- =========================================================
-- 7. Row Level Security
-- =========================================================

alter table public.categories       enable row level security;
alter table public.sources          enable row level security;
alter table public.summaries        enable row level security;
alter table public.user_interests   enable row level security;
alter table public.bookmarks        enable row level security;
alter table public.likes            enable row level security;
alter table public.reading_events   enable row level security;
alter table public.reports          enable row level security;
alter table public.requested_topics enable row level security;
alter table public.usage_log        enable row level security;

-- Public read
create policy "categories are public" on public.categories for select using (true);
create policy "sources are public"    on public.sources    for select using (true);
create policy "published summaries are public" on public.summaries
  for select using (status = 'published');

-- Users manage only their own rows
create policy "own interests" on public.user_interests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own likes" on public.likes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own reading events" on public.reading_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Anyone (including guests) can file a report, nobody can read them from the client
create policy "anyone can report" on public.reports
  for insert with check (true);

-- requested_topics and usage_log: no policies, so only the service role (your server) can access them.
-- The batch job and admin page must use the service role key, kept server-side only.
-- Never put the service role key in browser code or in a NEXT_PUBLIC_ variable.
