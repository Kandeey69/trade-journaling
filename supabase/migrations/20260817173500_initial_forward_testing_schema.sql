create extension if not exists "pgcrypto";

create type strategy_status as enum ('active', 'archived', 'researching');
create type forward_test_status as enum ('planned', 'active', 'paused', 'completed', 'abandoned');
create type account_type as enum ('simulation', 'funded-demo', 'live');
create type trade_direction as enum ('long', 'short');
create type journal_entry_type as enum (
  'trade_taken',
  'valid_setup_missed',
  'valid_setup_skipped',
  'invalid_setup_observed',
  'no_trade_day'
);
create type setup_grade as enum ('A+', 'A', 'B', 'C');
create type rule_state as enum ('followed', 'violated', 'not_applicable');
create type screenshot_category as enum ('before', 'entry', 'during', 'exit', 'review');
create type review_type as enum ('daily', 'weekly', 'monthly');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.strategies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  market text not null,
  instrument text not null,
  timeframe text not null,
  trading_session text not null,
  entry_rules text[] not null default '{}',
  exit_rules text[] not null default '{}',
  stop_loss_rules text[] not null default '{}',
  take_profit_rules text[] not null default '{}',
  risk_rules text[] not null default '{}',
  filters text[] not null default '{}',
  invalidation_conditions text[] not null default '{}',
  status strategy_status not null default 'researching',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.strategy_versions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  strategy_id uuid not null references public.strategies(id) on delete cascade,
  version_name text not null,
  notes text not null default '',
  rules_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique (strategy_id, version_name)
);

create table public.setups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  strategy_id uuid not null references public.strategies(id) on delete cascade,
  name text not null,
  description text not null default '',
  checklist text[] not null default '{}',
  example_screenshots jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.forward_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  strategy_id uuid not null references public.strategies(id) on delete restrict,
  strategy_version_id uuid not null references public.strategy_versions(id) on delete restrict,
  start_date date not null,
  end_date date,
  target_trade_count integer not null check (target_trade_count > 0),
  account_type account_type not null default 'simulation',
  default_risk_percent numeric(6, 3) not null default 0,
  status forward_test_status not null default 'planned',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_type journal_entry_type not null default 'trade_taken',
  trade_date date not null,
  entry_time time,
  exit_time time,
  symbol text not null,
  market text not null,
  direction trade_direction,
  account_type account_type not null default 'simulation',
  forward_test_id uuid references public.forward_tests(id) on delete set null,
  strategy_id uuid references public.strategies(id) on delete set null,
  strategy_version_id uuid references public.strategy_versions(id) on delete set null,
  setup_id uuid references public.setups(id) on delete set null,
  entry_price numeric(18, 6),
  stop_price numeric(18, 6),
  initial_target_price numeric(18, 6),
  exit_price numeric(18, 6),
  position_size numeric(18, 6),
  account_balance numeric(18, 2),
  risk_percent numeric(6, 3),
  risk_amount numeric(18, 2),
  planned_rr numeric(10, 3),
  realized_r numeric(10, 3),
  money_pnl numeric(18, 2),
  market_condition text,
  session text,
  day_of_week text,
  trend_state text,
  volatility text,
  news_environment text,
  custom_tags text[] not null default '{}',
  setup_grade setup_grade,
  psychology jsonb not null default '{}'::jsonb,
  thesis text,
  execution_notes text,
  mistake text,
  lesson_learned text,
  post_trade_review text,
  missed_reason text,
  expected_outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint executed_trade_has_direction check (entry_type <> 'trade_taken' or direction is not null)
);

create table public.trade_rule_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  journal_entry_id uuid not null references public.journal_entries(id) on delete cascade,
  label text not null,
  state rule_state not null default 'not_applicable',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.trade_screenshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  journal_entry_id uuid not null references public.journal_entries(id) on delete cascade,
  category screenshot_category not null,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type review_type not null,
  period_start date not null,
  period_end date not null,
  what_went_well text,
  mistakes text,
  rule_adherence_reflection text,
  important_observation text,
  adjustment_next_session text,
  best_trade_id uuid references public.journal_entries(id) on delete set null,
  worst_trade_id uuid references public.journal_entries(id) on delete set null,
  biggest_mistake text,
  best_execution text,
  lessons text,
  focus_next_period text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, type, period_start, period_end)
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_timezone text not null default 'UTC',
  default_account_type account_type not null default 'simulation',
  default_risk_percent numeric(6, 3) not null default 0.5,
  available_markets text[] not null default '{Futures,Forex,Crypto,Equities}',
  custom_tags text[] not null default '{}',
  psychology_tags text[] not null default '{Calm,Focused,Hesitant,FOMO,Fear,Overconfident,Revenge Trading}',
  setup_grades text[] not null default '{A+,A,B,C}',
  updated_at timestamptz not null default now()
);

create index strategies_user_status_idx on public.strategies(user_id, status);
create index strategy_versions_strategy_idx on public.strategy_versions(strategy_id, created_at desc);
create index setups_strategy_active_idx on public.setups(strategy_id, active);
create index forward_tests_user_status_idx on public.forward_tests(user_id, status, start_date desc);
create index forward_tests_strategy_version_idx on public.forward_tests(strategy_id, strategy_version_id);
create index journal_entries_user_date_idx on public.journal_entries(user_id, trade_date desc, entry_time desc);
create index journal_entries_filter_idx on public.journal_entries(
  user_id,
  forward_test_id,
  strategy_id,
  strategy_version_id,
  setup_id,
  symbol,
  direction,
  session,
  setup_grade
);
create index journal_entries_entry_type_idx on public.journal_entries(user_id, entry_type);
create index journal_entries_custom_tags_idx on public.journal_entries using gin(custom_tags);
create index journal_entries_psychology_idx on public.journal_entries using gin(psychology);
create index trade_rule_checks_entry_idx on public.trade_rule_checks(journal_entry_id, sort_order);
create index trade_rule_checks_label_state_idx on public.trade_rule_checks(user_id, label, state);
create index trade_screenshots_entry_idx on public.trade_screenshots(journal_entry_id, category);
create index reviews_user_period_idx on public.reviews(user_id, type, period_start desc);

alter table public.profiles enable row level security;
alter table public.strategies enable row level security;
alter table public.strategy_versions enable row level security;
alter table public.setups enable row level security;
alter table public.forward_tests enable row level security;
alter table public.journal_entries enable row level security;
alter table public.trade_rule_checks enable row level security;
alter table public.trade_screenshots enable row level security;
alter table public.reviews enable row level security;
alter table public.user_settings enable row level security;

create policy "Users manage their profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage strategies" on public.strategies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage strategy versions" on public.strategy_versions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage setups" on public.setups
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage forward tests" on public.forward_tests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage journal entries" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage trade rule checks" on public.trade_rule_checks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage trade screenshots" on public.trade_screenshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage reviews" on public.reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage settings" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('trade-screenshots', 'trade-screenshots', false)
on conflict (id) do nothing;

create policy "Users can read own screenshots" on storage.objects
  for select using (
    bucket_id = 'trade-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can upload own screenshots" on storage.objects
  for insert with check (
    bucket_id = 'trade-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update own screenshots" on storage.objects
  for update using (
    bucket_id = 'trade-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  ) with check (
    bucket_id = 'trade-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own screenshots" on storage.objects
  for delete using (
    bucket_id = 'trade-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
