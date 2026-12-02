-- MARYMA store schema (Supabase / Postgres)
--
-- Run this once in a fresh project (SQL Editor), or let the app do it through
-- the migration history. The app talks to these tables with the service_role
-- key only: RLS is on and no policies exist, so anon/authenticated see nothing.

create table if not exists public.maryma_products (
  slug text primary key,
  name text not null,
  name_en text,
  brand_slug text,
  category_slug text,
  price numeric(12,2) not null default 0,
  old_price numeric(12,2),
  stock integer not null default 0,
  active boolean not null default true,
  position integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.maryma_brands (
  slug text primary key,
  name text not null,
  name_en text,
  city text,
  founded integer,
  position integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.maryma_categories (
  slug text primary key,
  name text not null,
  name_en text,
  position integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.maryma_orders (
  number text primary key,
  customer_name text,
  customer_phone text,
  city text,
  total numeric(12,2) not null default 0,
  status text not null default 'قيد التجهيز',
  created_at timestamptz not null default now(),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.maryma_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists maryma_products_brand_idx on public.maryma_products (brand_slug);
create index if not exists maryma_products_category_idx on public.maryma_products (category_slug);
create index if not exists maryma_orders_created_idx on public.maryma_orders (created_at desc);

alter table public.maryma_products enable row level security;
alter table public.maryma_brands enable row level security;
alter table public.maryma_categories enable row level security;
alter table public.maryma_orders enable row level security;
alter table public.maryma_settings enable row level security;

grant select, insert, update, delete on public.maryma_products to service_role;
grant select, insert, update, delete on public.maryma_brands to service_role;
grant select, insert, update, delete on public.maryma_categories to service_role;
grant select, insert, update, delete on public.maryma_orders to service_role;
grant select, insert, update, delete on public.maryma_settings to service_role;

-- the browser never talks to these tables
revoke all on public.maryma_products, public.maryma_brands, public.maryma_categories,
  public.maryma_orders, public.maryma_settings from anon, authenticated;

-- public bucket for the images uploaded from /admin
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'maryma', 'maryma', true, 5242880,
  array['image/png','image/jpeg','image/webp','image/gif','image/avif']
)
on conflict (id) do update set public = true, file_size_limit = 5242880;
