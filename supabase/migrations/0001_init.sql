-- Schéma initial du Scraper : sources, items, scrape_runs.

create extension if not exists "pgcrypto";

-- Sources de scraping (configuration déclarative)
create table if not exists public.sources (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  base_url    text not null,
  config      jsonb not null default '{}'::jsonb,
  enabled     boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Données extraites
create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  source_id   uuid references public.sources(id) on delete cascade,
  external_id text,
  data        jsonb not null,
  scraped_at  timestamptz not null default now(),
  unique (source_id, external_id)
);

-- Historique des exécutions
create table if not exists public.scrape_runs (
  id          uuid primary key default gen_random_uuid(),
  source_id   uuid references public.sources(id) on delete set null,
  status      text not null default 'pending',
  items_count integer not null default 0,
  error       text,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists items_source_id_idx on public.items (source_id);
create index if not exists items_scraped_at_idx on public.items (scraped_at);
create index if not exists scrape_runs_source_started_idx
  on public.scrape_runs (source_id, started_at);

-- RLS: activée; l'accès applicatif passe par la clé service-role (bypass RLS).
-- Aucune policy publique n'est créée volontairement (données non exposées au client).
alter table public.sources enable row level security;
alter table public.items enable row level security;
alter table public.scrape_runs enable row level security;
