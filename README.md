# Hiba

Hiba — wireless customer loyalty and rewards platform.

Next.js App Router + Supabase Auth/Postgres. Intended for Vercel deployment by the
project owner. **Development build, not approved for live payments or customer data.**

## Working features

- Self-service owner signup, email confirmation and business setup.
- Role-specific owner, manager and cashier overviews using real, access-scoped data.
- Customer creation, search, profiles, optimistic-concurrency editing and manager
  archive/restore. Cashiers cannot change account phone numbers.
- Store drafts, staff invitations/acceptance, suspension/restoration and audit logs.
- Store gift catalog, manual availability, approved primary/backup gifts and editable
  cycle lengths. Existing cycles retain their original length.
- Qualifying-new-line enrollment, monthly bill-period confirmation, pending gifts,
  handover, retry protection, and requested manager reversals within 30 minutes.
- Owner-only customer CSV export, including the three-day read-only grace window.
- Responsive dashboards, separate animated marketing pages, accessible forms.

## Local setup

Use Node 24 and pnpm 11.19.0. Copy `.env.example` to `.env.local` and populate the
Supabase URL and publishable key for your project. Never put a secret/service-role
key in a `NEXT_PUBLIC_` variable or commit `.env.local`.

```sh
pnpm install --frozen-lockfile
pnpm verify
pnpm dev
```

Start at `/signup`, then `/dashboard/overview` after setup and authorized access.
Signup never starts a trial or grants paid access. Staff use the email named in
their invitation and `/join`; invitation delivery is not yet connected to email.

## Database and deployment

The existing Hiba development Supabase project already has the schema applied.
**Do not rerun foundation.sql or blindly push local migrations to that project.**
Local migration creation timestamps differ from hosted MCP application timestamps.
See [deployment and schema instructions](docs/DEPLOYMENT.md) before migration work.

## Verification and limitations

`pnpm verify` runs validation tests, generates Next.js route types, checks TypeScript,
and builds the app. The four `*-security.test.sql` suites run against development
Supabase as one transaction per file and roll back all their synthetic fixtures.
Read [testing checkpoints](docs/TESTING-CHECKPOINTS.md) and
[current delivery status](docs/DELIVERY-STATUS.md).

Stripe checkout, automatic subscription provisioning, offline-payment admin grants,
password recovery, invitation emails, staff role/assignment editing, account deletion,
and production operational hardening remain unfinished. No live deployment is
performed by this repository. Prices are agreed design inputs, not active billing.
