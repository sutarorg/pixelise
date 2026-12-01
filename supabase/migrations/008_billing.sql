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
