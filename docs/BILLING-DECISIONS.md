# Hiba self-service billing — approved requirements, September 24, 2026

## Approved by owner

- USD $40 per store per month, or $400 per store per year (save $80 annually).
- Prepare Stripe; no live payment processing has been authorized/configured here.
- One business uses one billing interval for all stores.
- Owners can add and set up stores themselves at any time.
- Show the exact prorated added-store amount and renewal impact first. Require
  explicit owner confirmation before charging. Activate only on confirmed payment.
- Added stores share the existing business renewal date.
- 60-day trial ONLY with an approved checkout coupon; card required. Clearly
  disclose automatic billing after trial and allow cancellation before the charge.
- Owner creates own login. Staff should use invitations and set their own passwords;
  platform operator should not manually create owner passwords.

## Implemented now

Account signup, verified-identity initial business/store provisioning, immutable
setup receipt, display-only pricing, no implicit trial or paid access. One initial
business per user. Owners can now add inactive store drafts; paid activation remains
unimplemented. Stores have privileged per-store access_until values; customer RLS
requires both business and store access. Checkout must connect to a billing ledger
and provision these entitlements only after confirmed payment.

## Stripe implementation still required

1. Test-mode Stripe account configuration and server-only keys; explicit Price IDs
   for the approved monthly/yearly USD amounts. Never trust client amounts/quantities.
2. Billing-customer mapping bound to the authenticated owner; hosted checkout and
   hosted billing portal (no card data through Hiba).
3. Per-store billing/entitlement records: the current foundation's business-level
   access_until is insufficient for per-store paid activation. Migrate authorization
   before opening additional-store creation; never unlock unpaid stores by quantity alone.
4. Draft -> payment pending -> active store lifecycle, with confirmed prorated quote,
   quote expiry/reconfirmation, idempotent subscription updates, and payment failure UX.
5. Signature-verified raw-body webhooks, unique event ledger, replay/out-of-order handling,
   and reconciliation with Stripe. Redirecting to success must never grant access.
6. Coupon eligibility/redemption ledger. Trial dates and approved coupons server-owned.
   Standard percentage discounts alone are not a safe substitute for trial eligibility.
7. Trial reminders, cancellation/end dates, failed-payment recovery and receipts.
8. Owner/manager/cashier invitations and permissions; no password sharing.
9. Test-mode end-to-end checks: checkout success/cancel, card authentication/failure,
   concurrent additions, duplicate/out-of-order events, trial cancellation/expiry,
   subscription expiry/grace, tenant isolation, and store archival/removal.

## Decisions needed before final billing behavior

- Does a trial coupon cover one store or every initial store? Maximum stores/redemptions?
- May additional stores join a running trial? Recommendation: same trial end date,
  never a fresh 60-day trial; eligibility limits must be explicitly chosen.
- Store removal: recommendation, cancel its renewal at period end, preserve data,
  no automatic mid-period refund unless the owner chooses a different policy.
- Taxes, business address/legal details, terms/privacy/refund policy, domain and
  public support email must be finalized before accepting live payments.

## Signup launch prerequisites

- Set server-only HIBA_APP_URL to the deployed trusted HTTPS origin. Development
  defaults to http://localhost:3000; production deliberately has no fallback.
- Keep Supabase email confirmation on. Set Site URL and allowlist the exact
  local/production /auth/callback URLs. Do not broadly allow arbitrary redirects.
- Configure and verify a transactional email sender/SMTP for public recipients;
  default Supabase SMTP may be restricted to project team addresses. Delivery and
  redirect configuration have not yet been tested end-to-end.
- Add abuse protection/rate limiting and password recovery before public launch.
- Verify signup -> email confirmation (same browser for PKCE) -> business setup ->
  resume after logout. Test expired/reused links and existing-email handling.

Database performance advisor reports only [unused-index informational notices](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index)
on this empty development project; retain the indexes until representative traffic
can justify any removal. The new foreign-key index warning was resolved.
