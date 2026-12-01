-- 014_queues.sql
-- pgmq queues for durable background work. Each queue has a processing
-- function that claims a message, dispatches to an Edge Function / cron worker,
-- and handles retry with exponential backoff.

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

-- Claim helpers: atomically claim the oldest unclaimed message.
create or replace function public.claim_video_submit()
returns setof public.video_submit_queue
language plpgsql
security definer
set search_path = ''
as $$
  update public.video_submit_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (select id from public.video_submit_queue
              where read_at is null order by id limit 1)
  returning *;
$$;

create or replace function public.claim_video_poll()
returns setof public.video_poll_queue
language plpgsql
security definer
set search_path = ''
as $$
  update public.video_poll_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (select id from public.video_poll_queue
              where read_at is null order by id limit 1)
  returning *;
$$;

create or replace function public.claim_email()
returns setof public.email_queue
language plpgsql
security definer
set search_path = ''
as $$
  update public.email_queue
  set claimed_at = now(), read_at = now(), attempts = attempts + 1
  where id = (select id from public.email_queue
              where read_at is null order by id limit 1)
  returning *;
$$;
