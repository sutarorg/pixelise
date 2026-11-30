-- 011_rls.sql
-- Row Level Security on every application table. Ownership-scoped by default.
-- Admin access is granted via policy functions; sensitive tables deny direct
-- client INSERT/UPDATE/DELETE entirely (all writes go through SECURITY
-- DEFINER RPC functions).

-- Helper: is the current auth user an admin?
create or replace function public.is_admin() returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role_id in ('admin', 'super_admin')
  );
$$;

-- Helper: own profile / row ownership.
create or replace function public.is_owner(p_user_id uuid) returns boolean
language sql
stable
as $$
  select auth.uid() = p_user_id;
$$;

-- Helper: own a generation event by resolving the parent job's owner.
create or replace function public.owns_job(p_job_id uuid) returns boolean
language sql
stable
as $$
  select auth.uid() = (
    select user_id from public.generation_jobs where id = p_job_id
  );
$$;

-- ---------------- Profiles / settings / roles ----------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_roles enable row level security;

create policy profiles_select_owner on public.profiles
  for select using (is_owner(user_id) or is_admin());

create policy profiles_update_owner on public.profiles
  for update using (is_owner(user_id) or is_admin());

create policy settings_all on public.user_settings
  for all using (is_owner(user_id) or is_admin());

-- Users can read their own role; only admins can grant/modify roles.
create policy user_roles_read_self on public.user_roles
  for select using (is_owner(user_id) or is_admin());

-- ---------------- Creators (catalog is public read) ----------------
alter table public.avatar_categories enable row level security;
alter table public.creator_avatars enable row level security;

create policy categories_read on public.avatar_categories
  for select using true;

create policy creators_read_public on public.creator_avatars
  for select using (active = true);

-- Admins can update creator records (activation, portrait, etc.).
create policy creators_update_admin on public.creator_avatars
  for update using is_admin();

-- ---------------- Products ----------------
alter table public.products enable row level security;
alter table public.product_assets enable row level security;

create policy products_select_owner on public.products
  for select using (is_owner(user_id) or is_admin());

create policy products_insert_owner on public.products
  for insert with check (is_owner(user_id));

create policy products_update_owner on public.products
  for update using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

create policy product_assets_owner on public.product_assets
  for all using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

-- ---------------- Projects & scripts ----------------
alter table public.ad_projects enable row level security;
alter table public.ad_scripts enable row level security;

create policy projects_owner on public.ad_projects
  for all using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

create policy scripts_owner on public.ad_scripts
  for all using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

-- ---------------- Generations & assets ----------------
alter table public.generation_jobs enable row level security;
alter table public.assets enable row level security;
alter table public.generation_events enable row level security;

create policy jobs_owner on public.generation_jobs
  for all using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

create policy assets_owner on public.assets
  for all using (is_owner(user_id) or is_admin()) with check (is_owner(user_id) or is_admin());

create policy generation_events_owner on public.generation_events
  for all using (owns_job(job_id) or is_admin()) with check (owns_job(job_id) or is_admin());

-- ---------------- Credits: read-only for clients, writes via RPC ----------------
alter table public.credit_wallets enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.credit_holds enable row level security;

create policy wallet_read_self on public.credit_wallets
  for select using (is_owner(user_id) or is_admin());

create policy ledger_read_self on public.credit_transactions
  for select using (is_owner(user_id) or is_admin());

create policy holds_read_self on public.credit_holds
  for select using (is_owner(user_id) or is_admin());

-- No insert/update/delete policies: clients cannot mutate credit tables.
-- All mutations happen via the SECURITY DEFINER RPC functions in 007.

-- ---------------- Billing: reads only ----------------
alter table public.credit_packs enable row level security;
create policy packs_read on public.credit_packs for select using true;

alter table public.purchases enable row level security;
create policy purchases_read_self on public.purchases
  for select using (is_owner(user_id) or is_admin());

alter table public.webhook_events enable row level security;
create policy webhook_read_admin on public.webhook_events
  for select using is_admin();

-- ---------------- Content ----------------
alter table public.email_outbox enable row level security;
create policy emails_read_admin on public.email_outbox
  for select using is_admin();

alter table public.contact_requests enable row level security;
create policy contacts_read_admin on public.contact_requests
  for select using is_admin();

alter table public.testimonials enable row level security;
create policy testimonials_read_public on public.testimonials
  for select using (status = 'verified');
create policy testimonials_write_admin on public.testimonials
  for all using is_admin() with check (is_admin());

alter table public.brand_references enable row level security;
create policy brand_read_authorized on public.brand_references
  for select using (authorized = true);
create policy brand_write_admin on public.brand_references
  for all using is_admin() with check (is_admin());

alter table public.public_content_approvals enable row level security;
create policy approvals_write_admin on public.public_content_approvals
  for all using is_admin() with check (is_admin());

-- ---------------- Audit & settings ----------------
alter table public.audit_logs enable row level security;
create policy audit_read_admin on public.audit_logs
  for select using is_admin();

alter table public.system_settings enable row level security;
create policy settings_read_admin on public.system_settings
  for select using is_admin();
create policy settings_write_admin on public.system_settings
  for all using is_admin() with check (is_admin());

-- Ensure trigger tables that backfill identity stay reachable by RPC.
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_owner(uuid) to authenticated;
grant execute on function public.owns_job(uuid) to authenticated;
