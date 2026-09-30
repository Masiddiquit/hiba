# Hiba testing checkpoints

This is a development preview, not ready for live customer records or payments.
Use invented customer names and reserved example phone numbers. Never share passwords,
confirmation URLs, payment details, or screenshots containing real customer records.

## Checkpoint 1 — Stores and team (implemented; staff walkthrough pending)

Verified in the owner's signed-in Edge session: management page, active store,
empty store-name validation, customer workspace navigation, and desktop/390px
layouts with no horizontal overflow. No stores or invitations were created by
this browser check. The steps below still need an actual staff-account walkthrough.

1. Log in with your owner account, open `/dashboard`, then **Stores & team**.
2. Confirm NOK and store 1445 are visible with development access. Its exact expiry
   is 2026-10-02 02:50:32 UTC (October 1, 10:50 p.m. America/New_York).
   There is no Stripe subscription, charge, or promotional trial.
3. Add a store called **TEST — Northside**. It must show **Inactive draft** and must
   not appear as an operational store in the customer-creation selector.
4. Rename that test store. Archive it, then restore it. Its records must remain and
   it must still be inactive. Do not archive the real first store for this test.
5. Invite a cashier using another email inbox YOU control, assigned to store 1445.
   No invitation email is sent yet: use `/signup` and then `/join` in another browser.
   Confirm the signup email and accept the matching invitation. Do not create another
   business for the staff account. A different email must not see/accept the invitation.
6. As that cashier, check customer lookup/creation in the assigned active store.
   They must not be able to access management or other stores.
7. As owner, suspend the test cashier. Refresh the cashier session; business access
   must be blocked without deleting history. Restore access and check again.
8. Repeat with a manager email you control. Manager can invite/manage cashiers in
   their assigned store, but cannot create stores, invite managers, or alter owners.
9. Revoke a pending test invitation and verify it cannot be accepted. Review the
   owner's management activity log. Expired invitations must also fail; the current
   SQL suite does not yet exercise invitation time expiry or explicit owner revocation.

Tell us which step you tried, what happened, and what you expected. Screenshots
are useful with private information hidden. No real staff invitation is needed yet.

### Automated checks

- `pnpm verify`: validation/unit tests, TypeScript, production build.
- Run each SQL test file in one database request; each uses synthetic fixture IDs
  and rolls back: `foundation-security.test.sql`, `onboarding-security.test.sql`,
  `management-security.test.sql`.
- Database checks exercise API roles, not just administrator queries; test tenant
  isolation, store scoping, spoofed input, revocation, privilege escalation, draft
  entitlement safety, invitation ownership, audit immutability and business-access
  expiry boundaries. Invitation time-expiry coverage remains to be added.
- These do not replace actual multi-browser staff signup/acceptance testing.

## Checkpoint 2 — Wireless reward workflow (core implemented September 30)

Owner/manager gift settings and cycle length; separate POS payment confirmation;
one reward per phone-bill period and account; no duplicate overlapping-line gifts;
approved replacements; pending gifts wait for handover; next cycle eligibility;
manager reversals within 30 minutes; audit history and concurrent cashier requests.
Read DELIVERY-STATUS.md for implemented boundaries and untested carrier edge cases.
New role-specific manager/cashier browser walkthroughs remain required.

## Checkpoint 3 — Billing (explicitly deferred)

Stripe test mode only: $40 monthly/$400 yearly per store; owner-confirmed prorated
store additions; no activation before confirmed payment; shared renewal date;
coupon-only, card-required 60-day trial; cancellation, failed payments, receipts,
signature verification, duplicate/out-of-order webhook handling and reconciliation.

## Final pre-launch gate

- Deploy a staging build and test production-like redirects, email sender, domain,
  invite delivery, password recovery, rate limits and anti-abuse protections.
- Enable/resolve [leaked password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
  Supabase reports it disabled; current documentation places this feature on Pro
  and above. No plan upgrade was made. Choose the launch plan before enabling.
- Re-test every permission with separate owner, manager, cashier and unrelated
  business sessions; expiry must block staff and permit owner read-only + CSV for
  exactly three days. Owner customer CSV export is now implemented; verify its download.
- Test backups/restoration, monitoring, error recovery, performance, phone layouts,
  keyboard/reduced-motion accessibility, and complete rewards/billing flows.
- Resolve security findings and required legal/support information. Remove or expire
  development grants; do not carry testing access into live billing accidentally.
- Get explicit owner approval before live deployment and real payment activation.

No monitoring automation is scheduled. These checkpoints are part of ongoing build
handoffs, not a promise to send background notifications.
