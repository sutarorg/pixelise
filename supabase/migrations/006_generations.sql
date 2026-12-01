-- 006_generations.sql
-- Durable generation jobs (canonical state) and output assets.
-- Job states: queued, submitting, submitted, processing, downloading,
-- storing, completed, failed, submission_unknown, needs_review.

do $$ begin
  create type public.generation_status as enum (
    'queued', 'submitting', 'submitted', 'processing', 'downloading',
    'storing', 'completed', 'failed', 'submission_unknown', 'needs_review'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.ad_projects(id) on delete cascade,
  script_id uuid references public.ad_scripts(id) on delete set null,
  creator_id uuid not null references public.creator_avatars(id),
  provider text not null default 'xai',
  model text not null default 'grok-imagine-video-1.5-lite',
  prompt_version text,
  prompt_text text,
  provider_request_id text,
  status public.generation_status not null default 'queued',
  stage text,
  resolution text not null default '720p',
  aspect_ratio text not null default '9:16',
  duration_seconds integer not null default 15,
  generate_audio boolean not null default true,
  attempt_count integer not null default 0,
  max_attempts integer not null default 5,
  next_poll_at timestamptz,
  lease_owner text,
  lease_expires_at timestamptz,
  credit_state text not null default 'none'
    check (credit_state in ('none', 'reserved', 'captured', 'released')),
  idempotency_key text not null unique,
  error_code text,
  error_detail text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists generation_jobs_user_id_idx on public.generation_jobs(user_id);
create index if not exists generation_jobs_status_idx on public.generation_jobs(status);
create index if not exists generation_jobs_next_poll_idx on public.generation_jobs(next_poll_at);
create index if not exists generation_jobs_provider_req_idx on public.generation_jobs(provider_request_id);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.ad_projects(id) on delete cascade,
  job_id uuid references public.generation_jobs(id) on delete cascade,
  bucket text not null,
  object_key text not null,
  purpose text not null default 'generation_output',
  mime_type text not null default 'video/mp4',
  byte_size integer,
  width integer,
  height integer,
  duration_seconds integer,
  checksum text,
  visibility text not null default 'private'
    check (visibility in ('private', 'public')),
  created_at timestamptz not null default now()
);

create index if not exists assets_user_id_idx on public.assets(user_id);
create index if not exists assets_job_idx on public.assets(job_id);

-- Job timeline (append-only event log per job).
create table if not exists public.generation_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.generation_jobs(id) on delete cascade,
  at timestamptz not null default now(),
  stage text not null,
  detail text,
  status public.generation_status not null,
  created_at timestamptz not null default now()
);

create index if not exists generation_events_job_idx on public.generation_events(job_id);
