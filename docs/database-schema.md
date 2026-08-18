# Forward Testing Journal Database Schema

This schema is designed for a single trader first, with Supabase Auth and row-level ownership ready for deployment.

## Core Tables

- `profiles`: one row per Supabase user, storing display name and timezone.
- `strategies`: trading models and their current editable rule fields.
- `strategy_versions`: immutable snapshots of a strategy's rules. Trades reference the version active when the trade happened.
- `setups`: reusable setup definitions and checklists under a strategy.
- `forward_tests`: structured testing campaigns for a specific strategy version.
- `journal_entries`: executed trades and non-executed observations such as missed setups, skipped setups, invalid setups, and no-trade days.
- `trade_rule_checks`: per-entry rule state snapshots with `followed`, `violated`, or `not_applicable`.
- `trade_screenshots`: screenshot metadata pointing to files in Supabase Storage.
- `reviews`: daily, weekly, and monthly review records.
- `user_settings`: personal defaults and configurable tags.

## Primary Analytics Shape

Executed performance statistics should filter `journal_entries` where:

```sql
entry_type = 'trade_taken'
and realized_r is not null
```

Missed/skipped/invalid/no-trade entries stay in the same journal table so they can be reviewed alongside trades, but they should be excluded from P&L and R-multiple performance calculations.

Rule adherence is calculated from `trade_rule_checks`:

```text
followed / (followed + violated)
```

Rows marked `not_applicable` are excluded from the denominator.

## Screenshot Storage

Screenshots are stored in the private Supabase Storage bucket `trade-screenshots`.

Recommended object path:

```text
{user_id}/{journal_entry_id}/{category}/{filename}
```

The migration includes storage policies that only allow a user to manage files under their own `user_id` folder.

## Important Indexes

- `journal_entries_filter_idx`: supports the high-value filters: forward test, strategy, version, setup, symbol, direction, session, and setup grade.
- `journal_entries_custom_tags_idx`: GIN index for tag filtering.
- `journal_entries_psychology_idx`: GIN index for psychology tag analysis.
- `trade_rule_checks_label_state_idx`: supports individual-rule execution analytics.
- `forward_tests_strategy_version_idx`: keeps campaign queries tied to strategy/version fast.

## Versioning Rule

Do not overwrite historical strategy rules on past trades. When a strategy changes, create a new `strategy_versions` row with a full `rules_snapshot`, then associate future trades with the new version.

## Relationship Hardening

Migration `20260818180500_harden_user_owned_relationships.sql` adds composite `(id, user_id)` uniqueness and matching composite foreign keys. This prevents records from referencing another user's strategy, version, setup, forward test, journal entry, rule checks, or screenshots even if a malformed authenticated request bypasses the UI.

The same migration creates a trigger that initializes `profiles` and `user_settings` when a Supabase Auth user is created.

## Development Seed

Optional sample data is available in `docs/development-seed.sql`. Create a test auth user first, replace the placeholder UUID with that user's `auth.users.id`, then run the script in a development Supabase project.

## Core Consistency Checks

Migration `20260818193000_forward_test_journal_consistency_indexes.sql` adds database-level trigger checks so:

- A forward test's strategy version must belong to its selected strategy.
- A journal entry's strategy version and setup must belong to the selected strategy.
- A journal entry tied to a forward test must match that forward test's strategy and version.

It also adds focused indexes for common journal filters: symbol, setup grade, and realized R for executed trades.
