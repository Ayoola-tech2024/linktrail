-- LinkTrail PostgreSQL Schema (Neon)
-- Tables & Indexes for Smart Links and Behavioral Telemetry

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
-- Phase 10: Multi-Tenant SaaS Readiness (Workspaces)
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
