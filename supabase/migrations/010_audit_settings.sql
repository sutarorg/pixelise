-- 010_audit_settings.sql
-- Audit log (append-only) and non-secret system settings.

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  actor_type text not null default 'user',
  action text not null,
  resource text,
  resource_id text,
  detail jsonb,
  ip text,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs(created_at);
create index if not exists audit_logs_actor_idx on public.audit_logs(actor);
create index if not exists audit_logs_resource_idx on public.audit_logs(resource, resource_id);

-- Only non-secret, safe-to-expose-to-admin settings live here. Secrets are
-- provider env vars / Vault, never this table.
create table if not exists public.system_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

insert into public.system_settings (key, value) values
  ('public_content', jsonb_build_object(
    'show_testimonials', true,
    'show_logo_wall', true,
    'show_brand_references', true,
    'admin_only_flag', false
  )),
  ('operational', jsonb_build_object(
    'maintenance_mode', false,
    'generation_provider', 'xai',
    'video_model', 'grok-imagine-video-1.5-lite',
    'default_video_settings', jsonb_build_object(
      'duration_seconds', 15, 'resolution', '720p', 'aspect_ratio', '9:16', 'generate_audio', true
    )
  ))
on conflict (key) do nothing;
