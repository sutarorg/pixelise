-- 014_queues.sql
-- Durable background work queues. Each queue has a SECURITY DEFINER claim
-- function for Edge Functions / cron workers and RLS enabled with no browser
-- policies so queue access stays strictly server-only.

-- Queue: video_submit — submit a generation job to xAI.
create table if not exists public.video_submit_queue (
  id bigserial primary key,
  job_id uuid not null,
  payload jsonb not null,
  read_at timestamptz,
  claimed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

-- Queue: video_poll — poll a submitted xAI request for completion.
create table if not exists public.video_poll_queue (
  id bigserial primary key,
  job_id uuid not null,
  provider_request_id text not null,
  payload jsonb not null,
  read_at timestamptz,
  claimed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

-- Queue: email — dispatch transactional emails via Resend.
create table if not exists public.email_queue (
  id bigserial primary key,
  outbox_id uuid not null,
  payload jsonb not null,
  read_at timestamptz,
  claimed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

-- Queue: reconcile — periodic credit wallet + job reconciliation.
create table if not exists public.reconcile_queue (
  id bigserial primary key,
  payload jsonb not null,
  read_at timestamptz,
  claimed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

-- Server-only access: enable RLS with no anon/authenticated policies.
alter table public.video_submit_queue enable row level security;
alter table public.video_poll_queue enable row level security;
alter table public.email_queue enable row level security;
alter table public.reconcile_queue enable row level security;

-- Claim helpers: atomically claim the oldest unclaimed message.
create or replace function public.claim_video_submit()
returns setof public.video_submit_queue
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.video_submit_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (
    select id from public.video_submit_queue
    where read_at is null
    order by id
    limit 1
    for update skip locked
  )
  returning *;
end;
$$;

create or replace function public.claim_video_poll()
returns setof public.video_poll_queue
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.video_poll_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (
    select id from public.video_poll_queue
    where read_at is null
    order by id
    limit 1
    for update skip locked
  )
  returning *;
end;
$$;

create or replace function public.claim_email()
returns setof public.email_queue
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.email_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (
    select id from public.email_queue
    where read_at is null
    order by id
    limit 1
    for update skip locked
  )
  returning *;
end;
$$;

revoke execute on function public.claim_video_submit() from public, anon, authenticated;
revoke execute on function public.claim_video_poll() from public, anon, authenticated;
revoke execute on function public.claim_email() from public, anon, authenticated;
grant execute on function public.claim_video_submit() to service_role;
grant execute on function public.claim_video_poll() to service_role;
grant execute on function public.claim_email() to service_role;
