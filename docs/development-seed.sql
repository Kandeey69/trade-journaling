-- Development seed for a single Supabase Auth user.
-- Replace the UUID below with the target auth.users.id before running in the Supabase SQL editor.
-- This seed is intended for local/dev projects only.

do $$
declare
  v_user_id uuid := '00000000-0000-0000-0000-000000000000';
  v_strategy_id uuid;
  v_version_id uuid;
  v_setup_id uuid;
  v_forward_test_id uuid;
begin
  if v_user_id = '00000000-0000-0000-0000-000000000000' then
    raise exception 'Replace v_user_id with a real auth.users.id before running this seed.';
  end if;

  insert into public.strategies (
    user_id,
    name,
    description,
    market,
    instrument,
    timeframe,
    trading_session,
    entry_rules,
    exit_rules,
    stop_loss_rules,
    take_profit_rules,
    risk_rules,
    filters,
    invalidation_conditions,
    status
  )
  values (
    v_user_id,
    'NY Open Reversal',
    'Fades the opening liquidity sweep after displacement back into range.',
    'Futures',
    'NQ',
    '1m execution / 15m context',
    'NY AM',
    array['HTF bias aligned', 'Liquidity taken', 'Entry inside session', 'Minimum R:R available', 'News filter respected'],
    array['Exit into opposing liquidity or invalidation'],
    array['Stop beyond sweep extreme'],
    array['Minimum 2R available'],
    array['Risk 0.25% to 0.5%'],
    array['No high-impact news within 10 minutes'],
    array['Second impulse continues away from range'],
    'active'
  )
  returning id into v_strategy_id;

  insert into public.strategy_versions (user_id, strategy_id, version_name, notes, rules_snapshot)
  select
    v_user_id,
    v_strategy_id,
    'v1.0',
    'Initial forward-test version.',
    jsonb_build_object(
      'entryRules', entry_rules,
      'exitRules', exit_rules,
      'stopLossRules', stop_loss_rules,
      'takeProfitRules', take_profit_rules,
      'riskRules', risk_rules,
      'filters', filters,
      'invalidationConditions', invalidation_conditions
    )
  from public.strategies
  where id = v_strategy_id
  returning id into v_version_id;

  insert into public.setups (user_id, strategy_id, name, description, checklist, active)
  values (
    v_user_id,
    v_strategy_id,
    'Liquidity Sweep',
    'Sweep prior liquidity, reclaim, and enter on retest.',
    array['HTF bias aligned', 'Liquidity taken', 'Entry inside session', 'Minimum R:R available', 'News filter respected'],
    true
  )
  returning id into v_setup_id;

  insert into public.forward_tests (
    user_id,
    name,
    strategy_id,
    strategy_version_id,
    start_date,
    target_trade_count,
    account_type,
    default_risk_percent,
    status,
    notes
  )
  values (
    v_user_id,
    'NQ NY Open v1.0',
    v_strategy_id,
    v_version_id,
    current_date,
    50,
    'simulation',
    0.5,
    'active',
    'Seed campaign for local workflow testing.'
  )
  returning id into v_forward_test_id;

  insert into public.journal_entries (
    user_id,
    entry_type,
    trade_date,
    entry_time,
    exit_time,
    symbol,
    market,
    direction,
    account_type,
    forward_test_id,
    strategy_id,
    strategy_version_id,
    setup_id,
    entry_price,
    stop_price,
    initial_target_price,
    exit_price,
    position_size,
    risk_percent,
    planned_rr,
    realized_r,
    session,
    day_of_week,
    custom_tags,
    setup_grade,
    psychology,
    thesis,
    execution_notes
  )
  values (
    v_user_id,
    'trade_taken',
    current_date,
    '09:42',
    '10:15',
    'NQ',
    'Futures',
    'short',
    'simulation',
    v_forward_test_id,
    v_strategy_id,
    v_version_id,
    v_setup_id,
    19182.25,
    19212.25,
    19102.25,
    19110.25,
    1,
    0.5,
    2.5,
    2.4,
    'NY AM',
    trim(to_char(current_date, 'Day')),
    array['seed', 'clean-reclaim'],
    'A',
    '{"confidence":8,"calm":true,"focused":true}'::jsonb,
    'Seed trade thesis.',
    'Seed execution notes.'
  );
end $$;
