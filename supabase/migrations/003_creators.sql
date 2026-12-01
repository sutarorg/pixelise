-- 003_creators.sql
-- Exactly 10 avatar categories and exactly 50 protected default creators.
-- Creator codes IND_CREATOR_001 .. IND_CREATOR_050 are unique and protected
-- from renumbering/deletion. Custom/private creators are stored separately
-- (is_default = false) and never mix with the protected 50.

create table if not exists public.avatar_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.creator_avatars (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_id uuid not null references public.avatar_categories(id),
  category_slug text not null,
  description text not null default '',
  visual_description text not null default '',
  setting text not null default '',
  presentation text not null default 'feminine'
    check (presentation in ('feminine', 'masculine')),
  age_appearance integer not null default 25
    check (age_appearance >= 21),
  tested_languages text[] not null default '{}',
  portrait_key text,
  portrait_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  is_default boolean not null default true,
  asset_health text not null default 'portrait_pending'
    check (asset_health in ('ready', 'portrait_pending', 'asset_missing')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists creator_avatars_category_idx on public.creator_avatars(category_id);
create index if not exists creator_avatars_active_idx on public.creator_avatars(active);

-- Guard: a default creator code can never be reused after deletion, and the
-- protected default set is exactly 50. These are enforced in the seed and by
-- the admin API (no delete on is_default = true).
