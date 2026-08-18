alter table public.strategies
  add constraint strategies_id_user_id_unique unique (id, user_id);

alter table public.strategy_versions
  add constraint strategy_versions_id_user_id_unique unique (id, user_id),
  add constraint strategy_versions_strategy_user_fk
    foreign key (strategy_id, user_id)
    references public.strategies (id, user_id)
    on delete cascade;

alter table public.setups
  add constraint setups_id_user_id_unique unique (id, user_id),
  add constraint setups_strategy_user_fk
    foreign key (strategy_id, user_id)
    references public.strategies (id, user_id)
    on delete cascade;

alter table public.forward_tests
  add constraint forward_tests_id_user_id_unique unique (id, user_id),
  add constraint forward_tests_strategy_user_fk
    foreign key (strategy_id, user_id)
    references public.strategies (id, user_id)
    on delete restrict,
  add constraint forward_tests_strategy_version_user_fk
    foreign key (strategy_version_id, user_id)
    references public.strategy_versions (id, user_id)
    on delete restrict;

alter table public.journal_entries
  add constraint journal_entries_id_user_id_unique unique (id, user_id);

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

  if new.setup_id is not null and not exists (
    select 1 from public.setups where id = new.setup_id and user_id = new.user_id
  ) then
    raise exception 'setup_id does not belong to this user';
  end if;

  return new;
end;
$$;

drop trigger if exists assert_journal_entry_ownership_before_write on public.journal_entries;

create trigger assert_journal_entry_ownership_before_write
  before insert or update on public.journal_entries
  for each row execute function public.assert_journal_entry_ownership();

create or replace function public.assert_journal_child_ownership()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.journal_entries where id = new.journal_entry_id and user_id = new.user_id
  ) then
    raise exception 'journal_entry_id does not belong to this user';
  end if;

  return new;
end;
$$;

drop trigger if exists assert_trade_rule_check_ownership_before_write on public.trade_rule_checks;
drop trigger if exists assert_trade_screenshot_ownership_before_write on public.trade_screenshots;

create trigger assert_trade_rule_check_ownership_before_write
  before insert or update on public.trade_rule_checks
  for each row execute function public.assert_journal_child_ownership();

create trigger assert_trade_screenshot_ownership_before_write
  before insert or update on public.trade_screenshots
  for each row execute function public.assert_journal_child_ownership();

create or replace function public.create_profile_and_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, timezone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    'UTC'
  )
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile_and_settings on auth.users;

create trigger on_auth_user_created_create_profile_and_settings
  after insert on auth.users
  for each row execute function public.create_profile_and_settings();
