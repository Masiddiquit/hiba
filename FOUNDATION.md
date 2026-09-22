# Hiba foundation — milestone 1

Verified 2026-09-22 against Supabase project `opugtqjsukktzinmlyvi`.
Applied remote migration: `20260922202921_hiba_tenant_customer_foundation`.
Four TypeScript validation tests and 31 database security assertions passed.
Supabase Security Advisor returned no findings. This is foundation coverage,
not a full application security audit or end-to-end test.
Performance Advisor reported only four unused-index informational findings on
the new empty tables. These supporting indexes are retained for future queries.
Reference: https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index

This is backend foundation code, not a finished or deployable website.
No real customer data, Auth users, subscription grants or payment processing are included.
The existing repository README is intentionally preserved.

## Included

- Businesses, stores, owner/manager/cashier membership and store assignments.
- Database-enforced tenant and store isolation using Supabase RLS.
- Customer creation with name, international primary phone and positive line count.
- Automatic, append-only customer creation audit records.
- No client-side membership changes, entitlement changes, edits or deletions.
- Expired access denies staff operations; owners retain read access for exactly
  three days after expiry. No data is automatically deleted.
- No automatic free trial. A missing entitlement fails closed.
- Dependency-free TypeScript input validation, runnable on Node 24.

## Run validation tests

```sh
node --test customer-validation.test.ts
```

The SQL regression test uses synthetic identities inside a single rolled-back
transaction. Run with a privileged SQL connection against a development database.
Never split it across requests. It leaves no test users or customer data behind.

## Database source

`foundation.sql` is the reviewed initial schema source, not a fabricated CLI
migration filename. It is intended for a fresh database only; do not rerun it on
an initialized database. Remote migration history is recorded by Supabase.
Before using CLI migrations, pull the remote schema/history into the repository
using the installed CLI's documented commands and verify synchronization.

Security guidance: https://supabase.com/docs/guides/database/postgres/row-level-security
Private authorization helpers use the authenticated identity and database
membership records, never editable user metadata. Keep `hiba_private` out of
Supabase's exposed API schemas. No secrets belong in this repository.

## Next milestones

1. Next.js application, Supabase login and controlled business onboarding.
2. Staff administration and linked phone lookup with one household reward state.
3. Payment-confirmation, reward-unlock and claim transactions with retry safety.
4. Gift stock/replacements, manager reversals and program duration settings.
5. Paid checkout, coupon-only trial, audited offline payment grants and CSV export.
6. Public pages, accessible dashboards and end-to-end verification.

The foundational `access_until` field is privileged infrastructure, not a finished
subscription system. Billing writes must be audited in the billing milestone.
Customer creation currently uses the primary number only. Linked numbers, edits,
reward eligibility and claim operations are not implemented yet.

Still confirm monthly eligibility boundaries, when reward progress advances,
replacement limits and the qualifying-new-line restart rule before coding them.
Vercel configuration and deployment remain with the owner.
