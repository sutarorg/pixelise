-- 004_products.sql
-- User-owned products and their assets (R2-backed).

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  description text not null default '',
  price_cents integer,
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  url text,
  verified_benefits text[] not null default '{}',
  target_audience text not null default '',
  offer text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  moderation_note text,
  asset_health text not null default 'missing_images'
    check (asset_health in ('complete', 'missing_images', 'invalid_url')),
  project_count integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_user_id_idx on public.products(user_id);
create index if not exists products_status_idx on public.products(status);

create table if not exists public.product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null,
  object_key text not null,
  mime_type text not null,
  byte_size integer not null,
  width integer,
  height integer,
  checksum text,
  status text not null default 'active'
    check (status in ('active', 'pending', 'deleted')),
  created_at timestamptz not null default now()
);

create index if not exists product_assets_product_idx on public.product_assets(product_id);
