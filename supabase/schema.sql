-- JobForge schema + RLS
-- Run in Supabase SQL editor after creating a project.

create extension if not exists "pgcrypto";

-- Profiles (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  trade_types text[] not null default '{}',
  phone text,
  email text,
  logo_url text,
  service_area text,
  tax_rate numeric(6,3) not null default 0,
  default_labor_rate numeric(12,2) not null default 95,
  default_markup_pct numeric(6,2) not null default 25,
  brand_color text not null default '#0E3A4D',
  terms text,
  payment_methods_note text,
  currency text not null default 'USD',
  invoice_next_number int not null default 1001,
  estimate_next_number int not null default 1001,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  address text,
  notes text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.estimates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  number text not null,
  title text not null,
  status text not null check (status in ('draft','sent','accepted','declined','expired')),
  notes text,
  deposit_amount numeric(12,2),
  deposit_pct numeric(6,2),
  valid_until date,
  photo_urls text[] not null default '{}',
  sent_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.estimate_line_items (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid not null references public.estimates(id) on delete cascade,
  description text not null,
  type text not null check (type in ('labor','material')),
  qty numeric(12,3) not null default 1,
  unit_cost numeric(12,2) not null default 0,
  markup_pct numeric(6,2) not null default 0,
  taxable boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.estimate_templates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  trade_type text,
  notes text,
  line_items jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  estimate_id uuid references public.estimates(id) on delete set null,
  title text not null,
  address text,
  status text not null check (status in ('scheduled','en_route','on_site','completed','cancelled')),
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  duration_minutes int,
  assigned_to text,
  notes text,
  travel_notes text,
  before_photos text[] not null default '{}',
  after_photos text[] not null default '{}',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_checklist_items (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  label text not null,
  done boolean not null default false,
  sort_order int not null default 0
);

create table if not exists public.job_parts (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  description text not null,
  qty numeric(12,3) not null default 1,
  cost numeric(12,2)
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  job_id uuid references public.jobs(id) on delete set null,
  estimate_id uuid references public.estimates(id) on delete set null,
  number text not null,
  status text not null check (status in ('draft','sent','partially_paid','paid','overdue')),
  discount_amount numeric(12,2) not null default 0,
  deposit_applied numeric(12,2) not null default 0,
  tax_rate numeric(6,3) not null default 0,
  notes text,
  stripe_payment_url text,
  due_date date,
  sent_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_line_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  type text not null check (type in ('labor','material')),
  qty numeric(12,3) not null default 1,
  unit_cost numeric(12,2) not null default 0,
  markup_pct numeric(6,2) not null default 0,
  taxable boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  amount numeric(12,2) not null,
  method text not null check (method in ('stripe','cash','check','zelle','other')),
  note text,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  parent_type text not null check (parent_type in ('customer','estimate','job','invoice')),
  parent_id uuid not null,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade unique,
  plan text not null check (plan in ('free','pro')) default 'free',
  status text not null check (status in ('active','canceled','past_due','trialing')) default 'active',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helper: current user's business ids
create or replace function public.my_business_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.businesses where user_id = auth.uid();
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.customers enable row level security;
alter table public.estimates enable row level security;
alter table public.estimate_line_items enable row level security;
alter table public.estimate_templates enable row level security;
alter table public.jobs enable row level security;
alter table public.job_checklist_items enable row level security;
alter table public.job_parts enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_line_items enable row level security;
alter table public.payments enable row level security;
alter table public.media_assets enable row level security;
alter table public.subscriptions enable row level security;
alter table public.activity enable row level security;

create policy "profiles_self" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "businesses_owner" on public.businesses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "customers_biz" on public.customers
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "estimates_biz" on public.estimates
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "estimate_items_biz" on public.estimate_line_items
  for all using (
    estimate_id in (select id from public.estimates where business_id in (select public.my_business_ids()))
  )
  with check (
    estimate_id in (select id from public.estimates where business_id in (select public.my_business_ids()))
  );

create policy "templates_biz" on public.estimate_templates
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "jobs_biz" on public.jobs
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "job_checklist_biz" on public.job_checklist_items
  for all using (job_id in (select id from public.jobs where business_id in (select public.my_business_ids())))
  with check (job_id in (select id from public.jobs where business_id in (select public.my_business_ids())));

create policy "job_parts_biz" on public.job_parts
  for all using (job_id in (select id from public.jobs where business_id in (select public.my_business_ids())))
  with check (job_id in (select id from public.jobs where business_id in (select public.my_business_ids())));

create policy "invoices_biz" on public.invoices
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "invoice_items_biz" on public.invoice_line_items
  for all using (invoice_id in (select id from public.invoices where business_id in (select public.my_business_ids())))
  with check (invoice_id in (select id from public.invoices where business_id in (select public.my_business_ids())));

create policy "payments_biz" on public.payments
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "media_biz" on public.media_assets
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "subs_biz" on public.subscriptions
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

create policy "activity_biz" on public.activity
  for all using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));

-- Storage bucket (run in dashboard or via API): jobforge-media
-- Recommended RLS: path prefix = business_id

create index if not exists customers_business_idx on public.customers(business_id);
create index if not exists estimates_business_idx on public.estimates(business_id);
create index if not exists jobs_business_idx on public.jobs(business_id);
create index if not exists jobs_scheduled_idx on public.jobs(scheduled_start);
create index if not exists invoices_business_idx on public.invoices(business_id);
