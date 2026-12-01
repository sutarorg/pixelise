-- 009_content.sql
-- Email outbox, contact requests, testimonials, brand references.

create table if not exists public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  recipient text not null,
  event_id text,
  provider text,
  provider_id text,
  status text not null default 'queued'
    check (status in ('queued', 'sent', 'failed', 'cancelled')),
  attempt_count integer not null default 0,
  next_attempt_at timestamptz,
  error text,
  payload jsonb,
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists email_outbox_status_idx on public.email_outbox(status);
create index if not exists email_outbox_event_idx on public.email_outbox(event_id);

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  business_name text,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'read', 'replied', 'archived')),
  reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  quote text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  consent_reference text,
  verified_on timestamptz,
  reviewed_by text,
  review_note text,
  approved_quote text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_references (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null,
  brand_kind text not null default 'brand',
    check (brand_kind in ('brand', 'person', 'creator')),
  brand_url text,
  evidence text,
  authorized boolean not null default false,
  authorized_at timestamptz,
  authorized_by text,
  status text not null default 'pending'
    check (status in ('pending', 'authorized', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_content_approvals (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  content_ref text not null,
  brand_name text,
  approved boolean not null default false,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (content_type, content_ref)
);
