# Hiba deployment handoff

The owner deploys to Vercel. No deployment, upgrade or charge is made by the agent.
Use a protected staging deployment first. Do not advertise this as a live paid SaaS.

## Existing Supabase project

The Hiba development project already contains the reviewed schema and RLS. Importing
the app repository into Vercel does not require rerunning SQL. Do not run foundation.sql
on an initialized database. Keep `hiba_private` out of the exposed API schemas.

The `supabase/migrations` files retain CLI creation timestamps; hosted application
history uses timestamps assigned by the MCP migration service. Before adopting
`supabase db push`, compare local/remote migration history and reconcile using the
CLI's current documented workflow. Never mark unapplied SQL as applied. The initial
foundation is in `foundation.sql`, outside that directory. On a NEW EMPTY project,
apply foundation first and the migration files in chronological order, recording
their history; this fresh-project path still needs a clean-database rehearsal.

Do not reuse development access grants or test records for commercial activation.
Current first-store access expires October 1, 2026 at 10:50 p.m. Eastern. This build
does not extend it. There is no self-service paid activation until billing is built.

## Vercel import settings

1. Import the private `Masiddiquit/hiba` GitHub repository, branch `main`.
2. Framework: Next.js. Root directory: repository root (not `app` or `hiba`).
3. Node.js: **24.x**. The package engine restricts the build to this major version.
   [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
4. Package manager: pinned `pnpm@11.19.0` from package.json. Install with
   `pnpm install --frozen-lockfile`; build with `pnpm build`. Leave framework output
   settings at their detected defaults. Run `pnpm verify` locally before deployment.
   [Build configuration](https://vercel.com/docs/builds/configure-a-build).
5. Set these environment variables for the intended environment:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Its publishable API key, never a secret/service-role key |
| `HIBA_APP_URL` | Exact HTTPS deployment origin, no path or trailing slash |
| `NEXT_PUBLIC_APP_URL` | Same HTTPS origin (public site configuration) |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Optional real support inbox; blank keeps contact unavailable |

6. In Supabase Auth URL configuration, set the appropriate Site URL and allow the
   exact `https://your-domain/auth/callback` URL. Keep localhost for local testing
   only; do not use broad production wildcard redirects. The signup action deliberately
   refuses an HTTP/local origin in production. [Supabase redirect documentation](https://supabase.com/docs/guides/auth/redirect-urls).
7. Deploy staging, then verify email signup → confirmation → login → onboarding,
   and every owner/manager/cashier workflow with separate sessions.
8. Follow the launch blockers in DELIVERY-STATUS.md. A successful build is not
   evidence that email redirects, billing or end-to-end production behavior work.

Use separate development/production databases and narrowly scoped preview variables.
Never commit environment files containing keys. Changing build-time public variables
requires a new deployment. No Stripe keys are needed for this unfinished billing build.
