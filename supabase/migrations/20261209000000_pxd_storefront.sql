-- ProdX Digital storefront: orders, payment events, delivery and contact tables.
--
-- NOT APPLIED to any hosted project. Apply it to a NEW Supabase project for this
-- storefront (recommended), not to the older shared ProdXStore project.
-- Every object uses the pxd_ prefix and touches nothing existing.
--
-- Security model: RLS on, no anon/authenticated policies. Only the server
-- (service role, from Next.js route handlers) reads or writes these tables.
-- Verified locally against PostgreSQL 16 (see docs/reports/phase-2/sql.txt).

create extension if not exists pgcrypto;

create table if not exists public.pxd_interest_registrations (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  region text check (region in ('in', 'intl')),
  marketing_consent boolean not null default false,
  consent_recorded_at timestamptz,
  source text not null default 'prelaunch',
  created_at timestamptz not null default now()
);

create table if not exists public.pxd_orders (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null,
  region text not null check (region in ('in', 'intl')),
  provider text not null check (provider in ('razorpay', 'gumroad')),
  currency text not null,
  amount_minor integer not null check (amount_minor > 0),
  buyer_email text not null,
  buyer_name text,
  status text not null default 'created'
    check (status in ('created', 'authorized', 'paid', 'failed', 'cancelled',
                      'refunded', 'partially_refunded', 'amount_mismatch', 'duplicate')),
  test_mode boolean not null default true,
  provider_order_id text unique,
  provider_payment_id text,
  -- Extra captured payments on an already-paid order (to be refunded by the owner).
  duplicate_payment_ids text[] not null default '{}',
  amount_refunded_minor integer not null default 0,
  -- SHA-256 (peppered) of the per-checkout token the browser holds. Lets the
  -- buyer's browser read/cancel only its own order.
  checkout_token_hash text,
  terms_accepted_at timestamptz,
  failure_reason text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pxd_orders_email_idx on public.pxd_orders (buyer_email, product_slug, status);
-- Duplicate-purchase guard: at most one paid order per email, product and mode.
create unique index if not exists pxd_orders_one_paid_per_buyer
  on public.pxd_orders (product_slug, buyer_email, test_mode) where status = 'paid';

create table if not exists public.pxd_payment_events (
  id bigint generated always as identity primary key,
  provider text not null,
  event_id text not null,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id)
);

create table if not exists public.pxd_download_grants (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.pxd_orders(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  max_downloads integer not null default 5,
  download_count integer not null default 0,
  recovery_count integer not null default 0,
  revoked_at timestamptz,
  email_sent_at timestamptz,
  last_downloaded_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.pxd_download_events (
  id bigint generated always as identity primary key,
  grant_id uuid not null references public.pxd_download_grants(id) on delete cascade,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.pxd_support_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  order_ref text,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

alter table public.pxd_interest_registrations enable row level security;
alter table public.pxd_orders enable row level security;
alter table public.pxd_payment_events enable row level security;
alter table public.pxd_download_grants enable row level security;
alter table public.pxd_download_events enable row level security;
alter table public.pxd_support_requests enable row level security;

create or replace function public.pxd_touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists pxd_orders_touch on public.pxd_orders;
create trigger pxd_orders_touch before update on public.pxd_orders
  for each row execute function public.pxd_touch_updated_at();

-- Atomically check and count one download. Service role only.
-- Access requires: a matching unrevoked grant, the order paid (or only
-- partially refunded), not expired, and under the download limit.
create or replace function public.pxd_claim_download(p_token_hash text, p_ip text, p_user_agent text)
returns table (result text, order_id uuid)
language plpgsql security definer set search_path = public as $$
declare g record;
begin
  select dg.id, dg.order_id, dg.expires_at, dg.max_downloads, dg.download_count, dg.revoked_at,
         o.status as order_status
    into g
    from pxd_download_grants dg
    join pxd_orders o on o.id = dg.order_id
   where dg.token_hash = p_token_hash
   for update of dg;

  if not found then return query select 'not_found'::text, null::uuid; return; end if;
  if g.revoked_at is not null or g.order_status not in ('paid', 'partially_refunded') then
    return query select 'revoked'::text, g.order_id; return;
  end if;
  if g.expires_at < now() then return query select 'expired'::text, g.order_id; return; end if;
  if g.download_count >= g.max_downloads then return query select 'limit'::text, g.order_id; return; end if;

  update pxd_download_grants
     set download_count = download_count + 1, last_downloaded_at = now()
   where id = g.id;
  insert into pxd_download_events (grant_id, ip, user_agent) values (g.id, p_ip, p_user_agent);
  return query select 'ok'::text, g.order_id;
end $$;

revoke all on function public.pxd_claim_download(text, text, text) from public, anon, authenticated;
grant execute on function public.pxd_claim_download(text, text, text) to service_role;

-- Private bucket for the paid ZIP. No storage policies: only short-lived signed
-- URLs created by the service role can read objects.
insert into storage.buckets (id, name, public)
values ('pxd-products', 'pxd-products', false)
on conflict (id) do nothing;
