-- Tidewell schema. Run in the Supabase SQL editor or with `supabase db push`.
-- All tables have RLS on and no policies: only the server (secret key) can read or write them.

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  name text generated always as (first_name || ' ' || last_name) stored,
  address1 text,
  city text,
  state text,
  postal_code text,
  date_of_birth date,
  dwolla_customer_id text,
  dwolla_customer_url text,
  created_at timestamptz not null default now()
);

create table public.banks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  bank_id text not null,          -- Plaid item id
  account_id text not null unique, -- Plaid account id
  access_token text not null,
  funding_source_url text not null,
  sharable_id text not null,
  created_at timestamptz not null default now()
);
create index banks_user_id_idx on public.banks (user_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric(12, 2) not null check (amount > 0),
  channel text not null default 'online',
  category text not null default 'Transfer',
  email text,
  sender_id uuid not null references public.users (id),
  sender_bank_id uuid not null references public.banks (id),
  receiver_id uuid not null references public.users (id),
  receiver_bank_id uuid not null references public.banks (id),
  created_at timestamptz not null default now()
);
create index transactions_sender_bank_idx on public.transactions (sender_bank_id);
create index transactions_receiver_bank_idx on public.transactions (receiver_bank_id);

alter table public.users enable row level security;
alter table public.banks enable row level security;
alter table public.transactions enable row level security;
