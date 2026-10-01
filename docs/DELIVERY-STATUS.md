# Hiba delivery status — September 30, 2026

## October 1: store setup and scoped development access

- Subscription setup now links back to business setup. Verified owners can add
  and rename store drafts before payment; the current store list survives navigation.
- `prepare_store` checks verified, active ownership in the database. This exception
  permits store metadata only, not customer/reward operations or staff invitations.
- An administrative, private business development grant can cover subsequently
  added stores. Every store inherits the same fixed expiry, with an audit record.
  Clients cannot issue or extend grants. There is no public billing bypass.
- The requested business received 30 days on October 1, ending October 31, 2026,
  at 11:57 AM America/New_York. No payment, card collection or auto-renewal.
- New regression suite: `store-preparation-security.test.sql` (26 assertions),
  plus the existing 111 database assertions. Synthetic fixtures are rolled back.
- Supabase type generation requires preserving the documented onboarding Insert
  override: only the three names are client writable; the trigger creates IDs.

## Implemented wireless core

Role-specific overview screens now share a premium, quiet dashboard shell: green
sidebar, warm neutral panels, accessible forms, responsive grids and live scoped
metrics. The animated public site remains separate. No fabricated analytics.

Owner: business overview, store drafts/name/archive/restore, manager and cashier
invitations, staff suspension/restoration, gift settings and customer CSV export.
Manager: assigned-store overview, cashier invitations/suspension, customer corrections,
gift settings and requested handover reversals. No owner or manager-role creation.
Cashier: customer registration/search, profile details and line-count updates,
qualifying-line enrollment, POS-paid confirmation, approved gift handover and reversal
requests. Account phone changes and customer archive/restore require a supervisor.

The database enforces tenant/store scope and entitlements, locks the household for
reward transitions, prevents duplicate bill-period receipts, rejects overlapping
periods, and permits only one pending gift. Payment confirmation does not advance
progress. A gift waits until handover; a retry cannot advance progress twice.

## Explicit implementation boundaries

- Monthly bill periods use start and next-period-start dates (exclusive end), not
  calendar-month eligibility. Current guardrail: 25–35 days, containing today.
  Carrier edge cases or unusual billing periods need review before launch.
- One configured primary gift and optional backup per store. Both are snapshotted
  at payment confirmation. Cashiers choose only those gifts, if marked available.
  Per-cycle-step gift schedules, broader replacement lists and stock counts are not built.
- Cycle length is 1–24 gifts, default 6, with one gift per paid bill period. Changes
  apply to new cycles only. Restart requires completion, elapsed original term, and
  a qualifying new-line activation no earlier than completion. Line-count edits do
  not establish eligibility. The new line is manually confirmed, not carrier-verified.
- Hiba records the cashier's POS confirmation; it does not process, verify or refund
  POS transactions. Reversal restores a pending gift and cycle progress only.
- Reversal requests and approvals must both occur within 30 minutes of handover;
  later reward activity can block reversal to keep the ledger consistent.
- Customer edits have revision checks and before/after audit details. No hard deletion.
- CSV includes accessible active/archived customers, uses formula-safe quoting and
  keyset pagination, and fails explicitly rather than truncating above 100,000 rows.
  Export is not a transactional snapshot if records change during export.

## Verification

- 31 unit/validation tests, Next route type generation, TypeScript and production build pass.
- 111 database assertions pass: 31 foundation, 17 onboarding, 33 management, 30 rewards.
  SQL fixtures are synthetic and rolled back, not production users.
- Signed-in owner browser: live overview, create/open/edit synthetic customer,
  persistence verified in Supabase, activity rendering, and mobile 390px no horizontal
  overflow. Gift/program setup, new-line cycle enrollment, payment confirmation,
  approved handover (0 to 1), reversal request/approval (1 to 0, gift waiting),
  and management screen rendering also passed. Supabase persistence was verified.
  Browser warnings/errors were empty at inspection. CSV browser download verification
  timed out in the browser tool; CSV formatting tests passed, but download needs retesting.
- New role-specific manager/cashier screens still need actual separate-session browser
  walkthroughs; SQL role checks do not substitute for those checks.
- No stress/load/concurrency run or clean-database restore rehearsal yet.

Browser fixtures remain in the development store: customer `TEST — Hiba workflow`,
gift `TEST — charging cable`, a six-gift program and one waiting gift after the test
reversal. No actual POS payment, physical gift, or card charge occurred. Existing
customer records were not edited. Do not carry these fixtures into production.

## Not complete / launch blockers

Stripe checkout/webhooks/subscription reconciliation and prorated stores are deferred
by the owner. Coupon-only trials and offline-payment admin grants are not active.
Additional stores remain drafts. Do not remove entitlement checks to bypass billing.

Still required: password recovery, invitation email delivery and production SMTP,
staff role/reassignment editing and account-management requests, account deletion/
ownership-transfer workflow, linked-line phone lookup, contact inbox, privacy/terms,
anti-abuse/rate limiting review, backup/restore drill and monitoring configuration.

Supabase Security Advisor reports leaked-password protection disabled. Resolve before
launch; [official password security guidance](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
No paid plan was purchased. Performance Advisor reports unused-index information;
supporting indexes were retained for realistic workload testing.

This is an implemented, tested development core, not the complete production SaaS.
No Vercel deployment or live payments have been performed.
