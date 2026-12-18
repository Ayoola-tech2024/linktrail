-- LinkTrail PostgreSQL Schema (Supabase)
-- Phase 2: Tables, Indexes, and Row Level Security (RLS)

-- Ensure pgcrypto is available for gen_random_uuid() on older Postgres versions
create extension if not exists pgcrypto;

-- ============================================================================
-- Table 1: public.links
-- Defines external routing endpoints, target destinations, and attribution tags.
-- ============================================================================
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  destination_url text not null,
  source_tag text not null,
  notify_on_click boolean not null default false,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete cascade
);

-- ============================================================================
-- Table 2: public.events
-- Captures raw clickstream, edge geolocation, and on-page behavioral telemetry.
-- ============================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  link_id uuid references public.links(id) on delete set null,
  event_name text not null,
  site text,
  path text,
  properties jsonb not null default '{}'::jsonb,
  country text,
  city text,
  device text,
  is_bot boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Indexes
-- ============================================================================
create index if not exists idx_links_slug
  on public.links(slug);

create index if not exists idx_events_session_created
  on public.events(session_id, created_at);

create index if not exists idx_events_created_desc
  on public.events(created_at desc);

create index if not exists idx_events_link_id
  on public.events(link_id);

-- ============================================================================
-- Row Level Security (RLS)
-- Server-side Route Handlers use SUPABASE_SERVICE_ROLE_KEY (bypasses RLS).
-- Direct client (anon / authenticated) access is isolated by default.
-- ============================================================================
alter table public.links enable row level security;
alter table public.events enable row level security;

-- Authenticated owners can manage their own links (for Phase 10 multi-tenant SaaS)
drop policy if exists "links_owner_select" on public.links;
create policy "links_owner_select"
  on public.links
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "links_owner_insert" on public.links;
create policy "links_owner_insert"
  on public.links
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "links_owner_update" on public.links;
create policy "links_owner_update"
  on public.links
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "links_owner_delete" on public.links;
create policy "links_owner_delete"
  on public.links
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Authenticated owners can read events linked to their own links
drop policy if exists "events_owner_select" on public.events;
create policy "events_owner_select"
  on public.events
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.links
      where links.id = events.link_id
        and links.user_id = auth.uid()
    )
  );
