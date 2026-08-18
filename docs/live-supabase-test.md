# Live Supabase Test Checklist

Use this checklist to verify the app against a real Supabase project. Do not use production credentials for early testing.

## 1. Create Supabase Project

Create a new Supabase project from the Supabase dashboard.

## 2. Add Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The app does not require `SUPABASE_SERVICE_ROLE_KEY` for normal user-facing CRUD.

## 3. Apply Migrations

Apply every SQL file in `supabase/migrations` in timestamp order:

1. `20260817173500_initial_forward_testing_schema.sql`
2. `20260818180500_harden_user_owned_relationships.sql`
3. `20260818193000_forward_test_journal_consistency_indexes.sql`

If using the Supabase CLI, link the project and run the equivalent migration workflow for your environment.

## 4. Configure Auth

Enable email/password authentication. For local testing, either disable email confirmation or be ready to confirm test-user emails.

## 5. Create User

Open `/login`, create a test user, then sign in. Confirm that protected routes redirect to `/login` before authentication.

## 6. Create Core Records

In the app:

1. Create a strategy.
2. Create a strategy version.
3. Create a setup for that strategy.
4. Create an active forward test using that strategy and version.
5. Open `/trades/new`.
6. Confirm the active forward test is preselected when it is the only active test.
7. Confirm strategy, version, setup choices, and risk percent are populated from the forward test.

## 7. Log Trade

Create a trade with:

- Symbol
- Direction
- Entry/stop/target/exit
- Risk/result
- Rule checklist states
- Tags and review notes

Confirm the created trade redirects to its detail page.

## 8. Upload Screenshot

On the trade detail page:

1. Select a screenshot category.
2. Drag one or more images onto the upload area.
3. Upload.
4. Confirm thumbnails appear.
5. Click a thumbnail and verify the lightbox opens.
6. Press Escape and verify the lightbox closes.
7. Delete a screenshot and verify it is removed.

The `trade-screenshots` bucket must remain private. Images should display through signed URLs.

## 9. Edit Trade

Open the edit page from trade detail:

1. Change realized R.
2. Change at least one rule state.
3. Save.
4. Confirm the same trade record updates and no duplicate trade is created.

## 10. Verify Stats

Check:

- Dashboard active test progress
- Total R
- Expectancy
- Win rate
- Rule adherence
- Forward-test detail progress
- Journal table row

Only `trade_taken` entries with `realized_r` should affect R statistics and forward-test completed trade count.

## 11. Verify Filters

Open `/trades` and test:

- Symbol
- Direction
- Grade
- Entry type
- Date range
- Rule adherence
- Quick filters

Refresh the filtered URL and confirm filters persist from query string parameters.

## 12. RLS Security Test

Create two users: User A and User B.

As User A:

1. Create a strategy, version, setup, forward test, trade, rule checks, and screenshot.
2. Record the created IDs.

As User B:

1. Sign in and visit normal app pages. User A records should not appear.
2. Try to directly open User A's `/trades/{id}` and `/forward-tests/{id}` URLs. They should not load.
3. Attempt insert/update requests that reference User A's strategy, version, setup, forward test, or journal entry. The request should fail because of RLS and relationship triggers.
4. Attempt to access User A screenshot storage paths. Signed URLs should not be creatable by User B.

## 13. Expected Result

The app should support:

Login -> create strategy -> create version -> create setup -> start forward test -> log trade -> upload screenshot -> edit trade -> see updated journal/dashboard/forward-test stats.

Do not mark the live test complete until it has been run with real Supabase credentials.
