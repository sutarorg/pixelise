-- 002_profiles_auth.sql
-- Profiles, user settings, and server-controlled roles.
-- auth.users is Supabase's GoTrue table. Profiles are created by a trigger
-- (see 012_triggers.sql) on new user signup.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  email text,
  email_verified_at timestamptz,
  business_name text,
  business_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on public.profiles(user_id);

-- User-controlled, non-security settings. Never holds secrets.
create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  locale text not null default 'en-IN',
  onboarding_state text not null default 'started',
  email_notifications boolean not null default true,
  profile_defaults jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Roles are server-controlled. A client can NEVER set its own role.
create table if not exists public.roles (
  id text primary key,
  label text not null,
  description text
);

insert into public.roles (id, label, description) values
  ('customer', 'Customer', 'Standard customer account.'),
  ('admin', 'Admin', 'Operations console access.'),
  ('super_admin', 'Super Admin', 'Full administrative access.')
on conflict (id) do nothing;

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id text not null references public.roles(id) on delete cascade,
  granted_at timestamptz not null default now(),
  granted_by text,
  primary key (user_id, role_id)
);

create index if not exists user_roles_user_id_idx on public.user_roles(user_id);
