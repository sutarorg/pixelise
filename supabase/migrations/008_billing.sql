-- 008_billing.sql
-- One-time credit packs and payment fulfillment. No subscriptions.

create table if not exists public.credit_packs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  credits integer not null check (credits > 0),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  dodo_product_id text not null,
  dodo_price_id text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pack_id uuid not null references public.credit_packs(id),
  credits integer not null,
  amount_cents integer not null,
  currency text not null default 'INR',
  dodo_order_id text unique,
  dodo_checkout_id text,
  dodo_webhook_event_id text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'fulfilled', 'failed', 'refunded', 'cancelled')),
  fulfillment_status text not null default 'unfulfilled'
    check (fulfillment_status in ('unfulfilled', 'fulfilled', 'reversed')),
  refund_state text not null default 'none'
    check (refund_state in ('none', 'requested', 'reversed', 'partial')),
  chargeback_state text not null default 'none'
    check (chargeback_state in ('none', 'disputed', 'won', 'lost')),
  paid_at timestamptz,
  fulfilled_at timestamptz,
  refunded_at timestamptz,
  credits_granted integer,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists purchases_user_id_idx on public.purchases(user_id);
create index if not exists purchases_status_idx on public.purchases(status);

-- Idempotent webhook event log.
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'dodo',
  event_id text not null unique,
  event_type text not null,
  payload jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  outcome text,
  error text
);

create index if not exists webhook_events_type_idx on public.webhook_events(event_type);

-- Add purchase credits. Called only inside the verified Dodo fulfilment txn.
-- Defined here (after public.purchases exists) while referencing credit tables
-- created in 007_credits.sql.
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
