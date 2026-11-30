-- 005_projects.sql
-- Ad projects and versioned, approved scripts.

create table if not exists public.ad_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  creator_id uuid not null references public.creator_avatars(id),
  objective text not null,
  format text not null default 'vertical_short',
  language text not null default 'en',
  tone text,
  duration_seconds integer not null default 15 check (duration_seconds = 15),
  resolution text not null default '720p' check (resolution in ('480p', '720p', '1080p')),
  aspect_ratio text not null default '9:16',
  status text not null default 'draft'
    check (status in ('draft', 'scripting', 'ready', 'generating', 'completed', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ad_projects_user_id_idx on public.ad_projects(user_id);
create index if not exists ad_projects_product_idx on public.ad_projects(product_id);

-- Scripts are immutable once approved; each version is a row.
create table if not exists public.ad_scripts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.ad_projects(id) on delete cascade,
  version integer not null,
  hook text,
  dialogue text,
  visual_direction text,
  product_action text,
  cta text,
  language text not null default 'en',
  structured_data jsonb,
  claim_warnings text[] not null default '{}',
  approved boolean not null default false,
  approved_at timestamptz,
  approved_by uuid,
  prompt_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, version)
);

create index if not exists ad_scripts_project_idx on public.ad_scripts(project_id);
