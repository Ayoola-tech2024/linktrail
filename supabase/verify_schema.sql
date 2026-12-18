-- Phase 2 Integration Sanity Checks
-- Validates:
--   1. Foreign key cascading (links.user_id -> auth.users ON DELETE CASCADE,
--      events.link_id -> links.id ON DELETE SET NULL)
--   2. JSONB payload ingestion & containment queries
--   3. Index usage via EXPLAIN ANALYZE
--   4. RLS isolation for anon / authenticated roles

\set ON_ERROR_STOP on

-- 1. Insert test user & link & events
insert into auth.users (id, email)
values ('11111111-1111-1111-1111-111111111111', 'owner@linktrail.dev')
on conflict (id) do nothing;

insert into public.links (id, slug, destination_url, source_tag, notify_on_click, user_id)
values (
  '22222222-2222-2222-2222-222222222222',
  'li',
  'https://damisile.name.ng/portfolio',
  'linkedin',
  true,
  '11111111-1111-1111-1111-111111111111'
);

insert into public.events (session_id, link_id, event_name, site, path, properties, country, city, device, is_bot)
values
  ('sess_abc123', '22222222-2222-2222-2222-222222222222', 'link_click', 'go.damisile.name.ng', '/r/li', '{"referrer":"linkedin.com"}'::jsonb, 'GB', 'London', 'Desktop', false),
  ('sess_abc123', '22222222-2222-2222-2222-222222222222', 'pageview', 'damisile.name.ng', '/portfolio', '{"title":"Portfolio"}'::jsonb, 'GB', 'London', 'Desktop', false),
  ('sess_abc123', '22222222-2222-2222-2222-222222222222', 'scroll_75', 'damisile.name.ng', '/portfolio', '{"dwell_ms":134000,"element":"download_cv"}'::jsonb, 'GB', 'London', 'Desktop', false);

-- 2. Validate JSONB ingestion & containment query
do $$
declare
  matched_count int;
begin
  select count(*) into matched_count
  from public.events
  where properties @> '{"element":"download_cv"}'::jsonb;

  if matched_count <> 1 then
    raise exception 'Expected 1 JSONB match, got %', matched_count;
  end if;
end $$;

-- 3. Validate EXPLAIN ANALYZE index usage (force planner to prefer index scans on small test set)
begin;
set local enable_seqscan = off;

explain analyze
select id, slug, destination_url
from public.links
where slug = 'li';

explain analyze
select event_name, path, created_at
from public.events
where session_id = 'sess_abc123'
order by created_at asc;

explain analyze
select id, session_id, event_name
from public.events
order by created_at desc
limit 10;
commit;

-- 4. Validate RLS isolation for anon role (must see 0 rows)
begin;
set local role anon;
do $$
declare
  anon_links int;
  anon_events int;
begin
  select count(*) into anon_links from public.links;
  select count(*) into anon_events from public.events;
  if anon_links <> 0 or anon_events <> 0 then
    raise exception 'RLS leak detected for anon: links=%, events=%', anon_links, anon_events;
  end if;
end $$;
commit;

-- 5. Validate FK ON DELETE SET NULL on events.link_id when link is deleted
delete from public.links where id = '22222222-2222-2222-2222-222222222222';
do $$
declare
  orphaned_events int;
begin
  select count(*) into orphaned_events
  from public.events
  where session_id = 'sess_abc123' and link_id is null;

  if orphaned_events <> 3 then
    raise exception 'Expected 3 events with link_id = NULL after link delete, got %', orphaned_events;
  end if;
end $$;

-- 6. Validate FK ON DELETE CASCADE on links.user_id when auth.users row is deleted
insert into public.links (slug, destination_url, source_tag, user_id)
values ('gh', 'https://github.com/Ayoola-tech2024', 'github', '11111111-1111-1111-1111-111111111111');

delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
do $$
declare
  remaining_links int;
begin
  select count(*) into remaining_links from public.links where slug = 'gh';
  if remaining_links <> 0 then
    raise exception 'Expected 0 links after user delete cascade, got %', remaining_links;
  end if;
end $$;

select 'ALL PHASE 2 SANITY CHECKS PASSED' as status;
