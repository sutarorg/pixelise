-- 007_credits.sql
-- Ledger-first credit system. Wallet cached fields always reconcile to the
-- immutable ledger. All balance changes go through SECURITY DEFINER RPC
-- functions; direct client INSERT/UPDATE/DELETE on wallets/ledger/holds is
-- revoked in 011_rls.sql.

create table if not exists public.credit_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  available integer not null default 0 check (available >= 0),
  held integer not null default 0 check (held >= 0),
  spent integer not null default 0 check (spent >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists credit_wallets_user_id_idx on public.credit_wallets(user_id);

-- Append-only ledger. Never deleted; corrections are compensating entries.
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null
    check (type in ('purchased', 'reserved', 'consumed', 'released', 'refunded', 'adjusted')),
  amount integer not null,              -- signed; positive = credit added
  balance_after integer not null,
  idempotency_key text unique,          -- dedupes retries / webhook replays
  source_ref text,                      -- purchase_id / job_id / reference
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists credit_transactions_user_id_idx on public.credit_transactions(user_id);
create index if not exists credit_transactions_type_idx on public.credit_transactions(type);

-- One active hold per generation. captured or released exactly once.
create table if not exists public.credit_holds (
  id uuid primary key default gen_random_uuid(),
  generation_id uuid not null unique references public.generation_jobs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null default 1,
  status text not null default 'reserved'
    check (status in ('reserved', 'captured', 'released')),
  idempotency_key text not null unique,
  note text,
  at timestamptz not null default now(),
  released_at timestamptz,
  captured_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists credit_holds_user_id_idx on public.credit_holds(user_id);

-- ---------------------------------------------------------------------------
-- RPC functions. SECURITY DEFINER with search_path='' so they cannot be
-- hijacked by a search_path-injected object. Callers must pass auth.uid()
-- or an admin role for user-scoped reads.
-- ---------------------------------------------------------------------------

create or replace function public.get_credit_balance(p_user_id uuid)
returns table (available integer, held integer, spent integer, discrepancy integer)
language plpgsql
security definer
set search_path = ''
as $$
  declare
    w public.credit_wallets;
    ledger_sum bigint;
  begin
    select * into w from public.credit_wallets where user_id = p_user_id;
    if not found then
      return query select 0, 0, 0, 0;
      return;
    end if;
    select coalesce(sum(amount), 0)::bigint into ledger_sum
    from public.credit_transactions where user_id = p_user_id;
    -- discrepancy = ledger-derived balance minus wallet projection
    return query select w.available, w.held, w.spent,
      (ledger_sum - w.available - w.held - w.spent)::integer;
  end;
$$;

-- Reserve exactly 1 credit for a generation. Idempotent on idempotency_key.
create or replace function public.reserve_generation_credit(
  p_generation_id uuid, p_idempotency_key text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_wallet public.credit_wallets;
    v_job public.generation_jobs;
    v_hold public.credit_holds;
  begin
    -- Idempotency: a duplicate key is a no-op success.
    select * into v_hold from public.credit_holds where idempotency_key = p_idempotency_key;
    if found then
      return true;
    end if;

    select * into v_job from public.generation_jobs where id = p_generation_id;
    if not found then
      raise exception 'generation not found' using errcode = '22023';
    end if;
    if v_job.credit_state = 'reserved' then
      raise exception 'credit already reserved for this generation' using errcode = '23505';
    end if;

    -- Lock the wallet row, then check available balance atomically.
    select * into v_wallet from public.credit_wallets
    where user_id = v_job.user_id for update;
    if not found then
      insert into public.credit_wallets (user_id) values (v_job.user_id)
      returning * into v_wallet;
    end if;
    if v_wallet.available < 1 then
      raise exception 'insufficient credits' using errcode = '22023';
    end if;

    insert into public.credit_holds (generation_id, user_id, amount, idempotency_key)
    values (p_generation_id, v_job.user_id, 1, p_idempotency_key)
    returning * into v_hold;

    insert into public.credit_transactions
      (user_id, type, amount, balance_after, idempotency_key, source_ref, reason)
    values
      (v_job.user_id, 'reserved', -1, v_wallet.available - 1,
       p_idempotency_key || ':tx', p_generation_id::text, 'credit held for generation');

    update public.credit_wallets
    set available = available - 1, held = held + 1, updated_at = now()
    where id = v_wallet.id;

    update public.generation_jobs
    set credit_state = 'reserved', updated_at = now()
    where id = p_generation_id;

    return true;
  end;
$$;

-- Capture exactly once, only after the final video is stored & validated.
create or replace function public.capture_generation_credit(p_generation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_hold public.credit_holds;
    v_wallet public.credit_wallets;
    v_job public.generation_jobs;
  begin
    select * into v_hold from public.credit_holds where generation_id = p_generation_id;
    if not found then
      raise exception 'no credit hold for this generation' using errcode = '22023';
    end if;
    if v_hold.status <> 'reserved' then
      return false;  -- already captured or released — idempotent no-op
    end if;

    select * into v_job from public.generation_jobs where id = p_generation_id;
    select * into v_wallet from public.credit_wallets
    where user_id = v_job.user_id for update;

    insert into public.credit_transactions
      (user_id, type, amount, balance_after, source_ref, reason)
    values
      (v_job.user_id, 'consumed', -1, v_wallet.available - 1,
       p_generation_id::text, 'credit consumed on verified delivery');

    update public.credit_wallets
    set held = held - 1, spent = spent + 1, updated_at = now()
    where id = v_wallet.id;

    update public.credit_holds
    set status = 'captured', captured_at = now()
    where id = v_hold.id;

    update public.generation_jobs
    set credit_state = 'captured', updated_at = now()
    where id = p_generation_id;

    return true;
  end;
$$;

-- Release exactly once on definitive failure / non-delivery.
create or replace function public.release_generation_credit(
  p_generation_id uuid, p_reason text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_hold public.credit_holds;
    v_wallet public.credit_wallets;
    v_job public.generation_jobs;
  begin
    select * into v_hold from public.credit_holds where generation_id = p_generation_id;
    if not found then
      return false;
    end if;
    if v_hold.status <> 'reserved' then
      return false;  -- already captured or released — idempotent no-op
    end if;

    select * into v_job from public.generation_jobs where id = p_generation_id;
    select * into v_wallet from public.credit_wallets
    where user_id = v_job.user_id for update;

    insert into public.credit_transactions
      (user_id, type, amount, balance_after, source_ref, reason)
    values
      (v_job.user_id, 'released', 1, v_wallet.available + 1,
       p_generation_id::text, coalesce(p_reason, 'credit released on generation failure'));

    update public.credit_wallets
    set available = available + 1, held = held - 1, updated_at = now()
    where id = v_wallet.id;

    update public.credit_holds
    set status = 'released', released_at = now(), note = p_reason
    where id = v_hold.id;

    update public.generation_jobs
    set credit_state = 'released', updated_at = now()
    where id = p_generation_id;

    return true;
  end;
$$;

-- Add purchase credits. Called only inside the verified Dodo fulfilment txn.
create or replace function public.add_purchase_credits(
  p_purchase_id uuid, p_idempotency_key text, p_amount integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_purchase public.purchases;
    v_wallet public.credit_wallets;
  begin
    select * into v_purchase from public.purchases where id = p_purchase_id;
    if not found then
      raise exception 'purchase not found' using errcode = '22023';
    end if;
    if v_purchase.fulfilled_at is not null then
      return false;  -- already fulfilled — idempotent no-op
    end if;

    select * into v_wallet from public.credit_wallets
    where user_id = v_purchase.user_id for update;
    if not found then
      insert into public.credit_wallets (user_id) values (v_purchase.user_id)
      returning * into v_wallet;
    end if;

    insert into public.credit_transactions
      (user_id, type, amount, balance_after, idempotency_key, source_ref, reason)
    values
      (v_purchase.user_id, 'purchased', p_amount, v_wallet.available + p_amount,
       p_idempotency_key, p_purchase_id::text, 'credits granted on verified payment');

    update public.credit_wallets
    set available = available + p_amount, updated_at = now()
    where id = v_wallet.id;

    update public.purchases
    set fulfilled_at = now(), credits_granted = p_amount
    where id = p_purchase_id;

    return true;
  end;
$$;

-- Admin adjustment: requires actor + reason, writes an audit entry.
create or replace function public.admin_adjust_credits(
  p_user_id uuid, p_amount integer, p_reason text, p_actor text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_wallet public.credit_wallets;
    v_key text := 'adjust:' || p_user_id::text || ':' || p_actor || ':' || now()::text;
  begin
    if p_reason is null or trim(p_reason) = '' then
      raise exception 'reason is required' using errcode = '22023';
    end if;
    if p_amount = 0 then
      return false;
    end if;

    select * into v_wallet from public.credit_wallets
    where user_id = p_user_id for update;
    if not found then
      insert into public.credit_wallets (user_id) values (p_user_id)
      returning * into v_wallet;
    end if;
    -- Never go negative on a manual debit.
    if p_amount < 0 and (v_wallet.available + p_amount) < 0 then
      raise exception 'adjustment would make wallet negative' using errcode = '22023';
    end if;

    insert into public.credit_transactions
      (user_id, type, amount, balance_after, idempotency_key, source_ref, reason)
    values
      (p_user_id, 'adjusted', p_amount, v_wallet.available + p_amount,
       v_key, p_actor, p_reason);

    update public.credit_wallets
    set available = available + p_amount, updated_at = now()
    where id = v_wallet.id;

    return true;
  end;
$$;

-- Reconcile a wallet: compare ledger-derived balance with the projection.
-- Repairs via a controlled append-only correction (adjusted entry), never by
-- editing the ledger. Returns the discrepancy found.
create or replace function public.reconcile_credit_wallet(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
  declare
    v_wallet public.credit_wallets;
    ledger_sum bigint;
    diff integer;
  begin
    select * into v_wallet from public.credit_wallets where user_id = p_user_id;
    if not found then
      return 0;
    end if;
    select coalesce(sum(amount), 0)::bigint into ledger_sum
    from public.credit_transactions where user_id = p_user_id;
    diff := (ledger_sum - v_wallet.available - v_wallet.held - v_wallet.spent)::integer;
    if diff = 0 then
      return 0;
    end if;
    -- Append a compensating adjustment so the projection matches the ledger.
    insert into public.credit_transactions
      (user_id, type, amount, balance_after, source_ref, reason)
    values
      (p_user_id, 'adjusted', diff, v_wallet.available + diff,
       'reconcile', 'automated ledger-wallet reconciliation correction');
    update public.credit_wallets
    set available = available + diff, updated_at = now()
    where id = v_wallet.id;
    return diff;
  end;
$$;
