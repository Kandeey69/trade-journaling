create or replace function public.assert_forward_test_version_strategy()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1
    from public.strategy_versions
    where id = new.strategy_version_id
      and strategy_id = new.strategy_id
      and user_id = new.user_id
  ) then
    raise exception 'strategy_version_id must belong to strategy_id';
  end if;

  return new;
end;
$$;

drop trigger if exists assert_forward_test_version_strategy_before_write on public.forward_tests;

create trigger assert_forward_test_version_strategy_before_write
  before insert or update on public.forward_tests
  for each row execute function public.assert_forward_test_version_strategy();

create or replace function public.assert_journal_entry_ownership()
returns trigger
language plpgsql
as $$
begin
  if new.forward_test_id is not null and not exists (
    select 1 from public.forward_tests where id = new.forward_test_id and user_id = new.user_id
  ) then
    raise exception 'forward_test_id does not belong to this user';
  end if;

  if new.strategy_id is not null and not exists (
    select 1 from public.strategies where id = new.strategy_id and user_id = new.user_id
  ) then
    raise exception 'strategy_id does not belong to this user';
  end if;

  if new.strategy_version_id is not null and not exists (
    select 1 from public.strategy_versions where id = new.strategy_version_id and user_id = new.user_id
  ) then
    raise exception 'strategy_version_id does not belong to this user';
  end if;

  if new.strategy_id is not null and new.strategy_version_id is not null and not exists (
    select 1
    from public.strategy_versions
    where id = new.strategy_version_id
      and strategy_id = new.strategy_id
      and user_id = new.user_id
  ) then
    raise exception 'strategy_version_id must belong to strategy_id';
  end if;

  if new.setup_id is not null and not exists (
    select 1 from public.setups where id = new.setup_id and user_id = new.user_id
  ) then
    raise exception 'setup_id does not belong to this user';
  end if;

  if new.strategy_id is not null and new.setup_id is not null and not exists (
    select 1
    from public.setups
    where id = new.setup_id
      and strategy_id = new.strategy_id
      and user_id = new.user_id
  ) then
    raise exception 'setup_id must belong to strategy_id';
  end if;

  if new.forward_test_id is not null and not exists (
    select 1
    from public.forward_tests
    where id = new.forward_test_id
      and user_id = new.user_id
      and strategy_id is not distinct from new.strategy_id
      and strategy_version_id is not distinct from new.strategy_version_id
  ) then
    raise exception 'journal strategy/version must match forward test';
  end if;

  return new;
end;
$$;

create index if not exists journal_entries_user_realized_r_idx
  on public.journal_entries(user_id, realized_r)
  where entry_type = 'trade_taken' and realized_r is not null;

create index if not exists journal_entries_user_symbol_idx
  on public.journal_entries(user_id, symbol, trade_date desc);

create index if not exists journal_entries_user_setup_grade_idx
  on public.journal_entries(user_id, setup_grade, trade_date desc)
  where setup_grade is not null;
