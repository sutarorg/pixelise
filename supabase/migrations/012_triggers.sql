-- 012_triggers.sql
-- Create a profile + empty credit wallet when a user signs up.
-- Idempotent and recoverable (handles users created before this trigger).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  insert into public.profiles (user_id, email)
  values (new.id, new.email)
  on conflict (user_id) do nothing;

  insert into public.credit_wallets (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at timestamps honest.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.user_settings
  for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger jobs_touch before update on public.generation_jobs
  for each row execute function public.touch_updated_at();
create trigger wallets_touch before update on public.credit_wallets
  for each row execute function public.touch_updated_at();
create trigger packs_touch before update on public.credit_packs
  for each row execute function public.touch_updated_at();
create trigger purchases_touch before update on public.purchases
  for each row execute function public.touch_updated_at();
