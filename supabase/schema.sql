-- Guichet — schéma Supabase (production)

create table if not exists providers (
  id text primary key,
  name text not null,
  city text not null,
  address text not null,
  agrement text not null,          -- n° agrément préfectoral (vérifié manuellement avant verified=true)
  siren text not null,
  rating numeric(2,1) default 0,
  delivery_days int not null default 5,
  verified boolean not null default false,
  description text default ''
);

create table if not exists offers (
  id text primary key,
  provider_id text not null references providers(id),
  title text not null,
  service_type text not null default 'domiciliation',
  monthly_price numeric(10,2) not null,
  setup_fee numeric(10,2) not null default 0,
  currency text not null default 'EUR',
  features jsonb not null default '[]'::jsonb,
  required_documents jsonb not null default '[]'::jsonb,
  url text default ''
);

create table if not exists dossiers (
  id text primary key,
  offer_id text not null references offers(id),
  provider_id text not null references providers(id),
  provider_name text not null,
  offer_title text not null,
  monthly_price numeric(10,2) not null,
  setup_fee numeric(10,2) not null default 0,
  currency text not null default 'EUR',
  company_name text not null,
  customer_email text not null,
  status text not null default 'pending_payment',
  agent_name text,
  documents_received jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists agent_events (
  id text primary key,
  tool text not null,
  args jsonb not null default '{}'::jsonb,
  result_summary text not null default '',
  agent_name text,
  created_at timestamptz not null default now()
);

create index if not exists offers_price_idx on offers (monthly_price);
create index if not exists dossiers_provider_idx on dossiers (provider_id);
create index if not exists agent_events_created_idx on agent_events (created_at desc);
