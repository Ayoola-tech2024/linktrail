-- LinkTrail PostgreSQL Schema (Neon)
-- Multi-User Tables & Indexes for Smart Links and Behavioral Telemetry

create extension if not exists pgcrypto;

-- ============================================================================
-- Table 0: public.users
-- Stores registered user accounts for multi-user workspaces.
-- ============================================================================
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'user',
  created_at timestamptz not null default now()
);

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
  user_id uuid
);

-- ============================================================================
-- Table 2: public.events
-- Captures raw clickstream, edge geolocation, and on-page behavioral telemetry.
-- ============================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  link_id uuid references public.links(id) on delete set null,
  owner_user_id uuid,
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

-- Safe migrations for existing Neon databases
alter table public.events
  add column if not exists owner_user_id uuid;
alter table public.links
  drop constraint if exists links_user_id_fkey;
alter table public.events
  drop constraint if exists events_owner_user_id_fkey;

-- ============================================================================
-- Indexes
-- ============================================================================
create index if not exists idx_links_slug
  on public.links(slug);

create index if not exists idx_links_user_id
  on public.links(user_id);

create index if not exists idx_events_session_created
  on public.events(session_id, created_at);

create index if not exists idx_events_created_desc
  on public.events(created_at desc);

create index if not exists idx_events_link_id
  on public.events(link_id);

create index if not exists idx_events_owner_user_id
  on public.events(owner_user_id);

-- ============================================================================
-- Multi-Tenant SaaS Workspaces (Optional grouping)
-- ============================================================================
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  custom_domain text unique,
  created_at timestamptz not null default now()
);

alter table public.links
  add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

create index if not exists idx_links_workspace_id
  on public.links(workspace_id);

-- ============================================================================
-- Table 3: public.api_keys
-- Stores SHA-256 hashed personal API keys for the LinkTrail MCP server.
-- ============================================================================
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  key_hash text not null unique,
  key_prefix text not null,
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_api_keys_user_id
  on public.api_keys(user_id);

-- ============================================================================
-- M1 Upgrade: Attribution, Edge Geo/ASN, Bot Classification & Human Score
-- Safe, nullable, zero-downtime column additions to public.events
-- ============================================================================
alter table public.events
  add column if not exists referrer text,
  add column if not exists referrer_host text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_term text,
  add column if not exists utm_content text,
  add column if not exists ref_param text,
  add column if not exists region text,
  add column if not exists asn text,
  add column if not exists user_agent text,
  add column if not exists bot_name text,
  add column if not exists bot_category text,
  add column if not exists human_score smallint;

create index if not exists idx_events_referrer_host
  on public.events(referrer_host);

create index if not exists idx_events_utm_source
  on public.events(utm_source);

-- ============================================================================
-- Table 4: public.crawler_events
-- Silent AEO/GEO & bot telemetry table (never triggers user alerts).
-- ============================================================================
create table if not exists public.crawler_events (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid,
  link_id uuid references public.links(id) on delete set null,
  site text,
  path text,
  bot_name text not null,
  bot_category text not null,
  detection_reason text,
  user_agent text,
  asn text,
  country text,
  region text,
  city text,
  created_at timestamptz not null default now()
);

create index if not exists idx_crawler_events_owner_created
  on public.crawler_events(owner_user_id, created_at desc);

create index if not exists idx_crawler_events_category_created
  on public.crawler_events(bot_category, created_at desc);

create index if not exists idx_crawler_events_name_created
  on public.crawler_events(bot_name, created_at desc);

create index if not exists idx_crawler_events_path
  on public.crawler_events(path);

-- ============================================================================
-- Table 5: public.sessions
-- Atomic session rollup, human verification state, and alert deduplication.
-- ============================================================================
create table if not exists public.sessions (
  session_id text primary key,
  owner_user_id uuid,
  link_id uuid references public.links(id) on delete set null,
  site text,
  entry_path text,
  first_referrer text,
  first_referrer_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  ref_param text,
  country text,
  region text,
  city text,
  device text,
  asn text,
  is_bot boolean not null default false,
  is_human_verified boolean not null default false,
  human_score smallint not null default 0,
  alert_sent_at timestamptz,
  pageview_count int not null default 0,
  max_scroll smallint not null default 0,
  total_dwell_ms int not null default 0,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists idx_sessions_owner_last_seen
  on public.sessions(owner_user_id, last_seen_at desc);

create index if not exists idx_sessions_verified_last_seen
  on public.sessions(is_human_verified, last_seen_at desc);

create index if not exists idx_sessions_utm_source
  on public.sessions(utm_source);

-- ============================================================================
-- Table 6: public.workspace_settings
-- Per-owner notification routing, alert thresholds, quiet hours, and plan.
-- ============================================================================
create table if not exists public.workspace_settings (
  owner_user_id uuid primary key,
  telegram_chat_id text,
  discord_webhook_url text,
  alert_mode text not null default 'verified',
  min_human_score smallint not null default 30,
  ignore_datacenter_alerts boolean not null default true,
  quiet_hours_start smallint,
  quiet_hours_end smallint,
  timezone text not null default 'UTC',
  digest_enabled boolean not null default false,
  plan text not null default 'free',
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Phase 4 & 6: Link Expiry, Click Caps & Uptime Monitors
-- ============================================================================
alter table public.links
  add column if not exists expires_at timestamptz;
alter table public.links
  add column if not exists max_clicks integer;

create table if not exists public.uptime_monitors (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null,
  name text not null,
  url text not null,
  last_status int,
  last_latency_ms int,
  is_up boolean,
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_uptime_monitors_owner
  on public.uptime_monitors(owner_user_id);


