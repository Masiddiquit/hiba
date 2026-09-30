# Hiba build status — 2026-09-24

This is an incomplete development application, not a launch-ready product.

## Local code added

- Home, about, contact, login, 404 and error pages with responsive styling.
- Decorative CSS depth/entrance/scroll effects on public pages only, with reduced-motion support.
- Supabase password login and local-session logout; server-side cookie refresh and no-store responses.
- Authenticated customer directory with business selection, name/full-primary-phone search and pagination.
- Customer creation form with server validation. The database remains the authorization boundary;
  inserts use the signed-in user's publishable-key client, never a service-role key.
- Owner read-only expiry presentation; no automatic trial or membership/entitlement provisioning.
- Generated database TypeScript types from the existing Hiba project.
- Local ignored .env.local uses the existing public project URL and publishable key only.

The contact page deliberately has no fake submission form. Set NEXT_PUBLIC_SUPPORT_EMAIL
to the selected business support address to enable its email link.

## Verification

Update after the initial UI milestone: the user's PowerShell screenshot confirmed
all nine original tests, TypeScript checking and production compilation succeeded.
That successful build predates the homepage redesign described below.

- User installed the pinned dependencies successfully; pnpm-lock.yaml now exists.
- Nine Node tests passed: customer validation, entitlement UI boundaries, UUID validation,
  and literal-name search escaping.
- Earlier foundation milestone: 31 SQL authorization assertions passed in a rolled-back
  transaction. No schema changes were made in this UI milestone.
- Type checking and production build were attempted, but both were blocked before the
  compiler started: EPERM reading package files inside node_modules/.pnpm from this
  restricted agent session. A PowerShell read also returned access denied.
- No development server started. Visual/responsive, successful login, customer save,
  logout, network-failure and browser end-to-end tests remain UNVERIFIED.

Run in the user's normal PowerShell, from this folder, after making the bundled Node
and pnpm commands available on PATH:

```powershell
pnpm verify
```

If verification passes, run `pnpm dev` and open http://localhost:3000 for browser review.
An authenticated end-to-end test also needs a deliberately provisioned test identity,
business, store, membership and time-bounded entitlement. No such account was created
and no default credentials exist. Do not use real customer data for the first test.

## Not shipped

This milestone is LOCAL ONLY. Only the earlier five foundation files are confirmed
committed to GitHub. These app files, configuration and lockfile still need to be
verified and committed. Do not upload .env.local, node_modules or generated build files.
Vercel configuration/deployment remains with the user.

## Still required

Business onboarding, staff administration, password recovery, linked secondary numbers,
reward cycles, bill-period eligibility, payment confirmation, gift stock, approved
replacements, claim concurrency/idempotency, manager reversals, CSV export, paid checkout,
coupon-only trials, audited offline grants, legal pages and full-flow security testing.
Public enrollment stays unavailable until onboarding/billing and launch checks exist.

Authentication implementation follows Supabase's SSR client/proxy guidance:
https://supabase.com/docs/guides/auth/server-side/creating-a-client

## Homepage redesign — subsequent September 24 work

The user rejected the first page's subtle effects as too basic. They supplied
HorizonX (https://horizonx.so/) and Übernatural (https://www.ubernatural.io/#works)
as inspiration, plus two Facebook share links. Both design sites were inspected.
HorizonX's ARQ-01 page describes a 289-frame product sequence; its premium source
was neither downloaded nor copied. The Facebook reel redirected to
https://www.facebook.com/reel/1396490528664374 and presented a login prompt;
the reel itself was not reviewed. No subscription or asset purchase was made.

Local changes: rewritten home page, scoped home-motion.css, GiftStory client
component, pure motion interpolation and four tests. Scroll rotates a CSS-built
box, lifts the lid and reveals a card through three text chapters. Normal scrolling
is preserved; a skip link and pause/resume are provided. Reduced-motion and short
screens show an unpinned story. No dashboard, auth or database changes.

This is CSS 3D geometry, not a WebGL/model-rendering implementation or a cinematic
rendered image sequence. It is a prototype towards the user's reference quality,
not a verified claim that the target visual quality has been achieved.

All 13 Node tests pass. Typecheck was attempted again but the agent still gets EPERM
reading the installed TypeScript executable. The redesigned page has NOT been
visually verified or production-built. User was asked to stop pnpm start and run
pnpm dev, then reply ready so the new version can be inspected. pnpm start keeps
serving the previous compiled build until rebuilt. Browser review must cover
desktop/mobile start, mid-scroll, fully open, reverse scroll, pause/resume, skip,
reduced motion, clipping and console errors before treating this revision as done.

## Preview repair — September 24

After filesystem/network permissions changed, the agent could run the installed
toolchain. Confirmed port 3000 was still served by Hiba's old `next start` process
(PID 64060), with the original headline in the browser. Stopped that exact process
after rechecking its command line and started `pnpm dev --hostname 127.0.0.1 --port 3000`.
Dev process is tracked in execution session 10730. Local only; no deployment.

The actual in-app viewport was 639×478. The original short-height fallback disabled
motion at <=650px, so it was changed to <=350px, with a compact animated layout for
351–650px. Reduced-motion preference is still respected. Browser now shows the new
headline and animated gift: visually verified closed and open frames, rotating box,
lifted lid, emerging card and chapter transition. Pause/resume toggles verified.
Browser error/warning logs were empty. All 13 Node tests and TypeScript checking pass.
Full breakpoint/reduced-motion/end-to-end app testing and a new production build
remain outstanding. The live preview now hot-reloads local source edits.

## Premium homepage refinement — September 24

Refined only the public homepage: midnight/champagne palette, modern sans-serif
headlines paired with editorial italic accents, layered metallic concept cards,
green gift packaging with satin-gold ribbons, and softer workflow panels. No new
dependencies, database changes, dashboard edits, or deployment. React guidance kept
the new hero server-rendered; existing scroll animation remains RAF-based with
pause and reduced-motion support.

TypeScript, all 13 Node tests, and production build passed. Browser inspected at
1440×900 and 390×844, including gift opening and chapter transitions. Fixed narrow
screen watermark overflow and increased clearance for the raised lid. Browser
error/warning logs empty. Temporary viewport override reset after testing.
This verifies the visual refinement, not completion of the full rewards product.

## Animated banner — September 24

Added a small client motion boundary around server-rendered banner content.
Cards float and tilt continuously, orbital rings and emblem rotate, and a light
reflection sweeps the front card. Scroll progress fans the cards apart. Copy and
links stay stationary. Includes pause/resume, reduced-motion handling, offscreen
and hidden-tab suspension, passive scrolling, RAF batching, and listener cleanup.
No animation dependencies or backend/dashboard changes.

Verified normal 639px preview plus 390px phone and 1440px desktop layouts; no
horizontal overflow. Verified changing scroll transforms, reversing to zero,
pause freezing the transform, resume, and empty browser warning/error logs.
Reduced-motion fallback implemented but OS preference switching was not exercised.
All 15 tests, TypeScript checking, and production build passed. Preview restored
to normal viewport at the top with banner animation enabled. Local only.

## Expanded public pages — September 24

Home now includes reward-feature panels, owner/manager/cashier role descriptions,
and six native expandable FAQs. About has a new dimensional brand hero, mission,
principles, and an explicitly non-dated development roadmap. Contact has inquiry
categories, contact-channel guidance, a privacy-conscious checklist, and support
FAQs. Shared server-rendered components and scoped CSS keep this separate from
the dashboard. Existing hero and gift motion remain intact.

Public email is not configured: contact links lead to an honest unavailable-channel
notice. No messages are collected or sent. Asked the user for a business email;
the existing configured-email branch supports mailto drafts, not backend delivery.
No fake testimonials, adoption numbers, or launch availability claims added.

TypeScript, all 15 tests, and production build passed. Reviewed desktop/phone
layouts and navigation; verified FAQ expansion and contact-section anchor links.
Fixed dark-panel text contrast and added the Next.js smooth-scroll HTML attribute
after observing a navigation warning. No deployment or database changes.

## Owner self-service signup and initial setup — September 24

Added /signup, email-confirmation callback/failure page, /onboarding, business setup
form, login/signup navigation and no-workspace routing. Authenticated server actions
validate every input. A private database trigger binds owner identity to auth.uid(),
checks confirmed/non-banned/non-anonymous Auth state, and creates the business,
owner membership and first store atomically. Retries are serialized and do not
create duplicate businesses. An immutable per-user receipt allows setup to resume.
Setup grants NO paid access and starts NO trial; access_until remains NULL.

Applied three versioned migrations to hiba (opugtqjsukktzinmlyvi). A security test
found a same-statement RETURNING/read-policy visibility issue; fixed in a second
migration. Receipt read scope is its original authenticated creator, not workspace
membership; it never exposes customers or grants workspace access. Added FK index.
Generated database types were compared; onboarding Insert is intentionally narrowed
to the three permitted name columns, because the trigger supplies generated IDs.

Verified: 21 code tests, TypeScript and production build; 17 new onboarding SQL
assertions plus all 31 existing foundation SQL assertions. Synthetic SQL fixtures
were rolled back; Auth users and receipts both remain zero. Security advisor clean.
Browser: desktop/390px signup, required-field validation, signed-out onboarding
redirect to login, and missing-code callback with external next parameter safely
returning to local confirmation-help page. No browser errors/warnings observed.

Email signup is enabled and confirmation required (live Auth settings). Actual
email delivery, redirect allowlist and successful email-to-session-to-setup browser
flow still require verification; DO NOT claim fully tested signup or launch readiness.
Production requires trusted HIBA_APP_URL; it deliberately fails closed if absent.
Public SMTP, password recovery and anti-abuse controls remain launch prerequisites.

Owner approved $40/month or $400/year PER STORE, Stripe preparation, one billing
interval per business, prorated added-store charge after explicit confirmation,
shared renewal date, and card-required coupon-only 60-day trials with automatic
billing. Prices are display-only. See docs/BILLING-DECISIONS.md for implementation
and outstanding decisions. Stripe checkout/webhooks, store additions, staff invites,
and per-store billing entitlements are NOT implemented. Existing business-wide
entitlement logic must be migrated before additional paid stores can be activated.

App code remains local, not committed/pushed/deployed in this turn. Database changes
are live in the development Supabase project. No paid services or subscriptions started.

## Stores, staff invitations and development access — September 24–25

This milestone supersedes the previous "not implemented" notes for store additions,
basic staff invitations, and per-store access gating. The user reports successful
signup, confirmation email, login and initial account setup.

Added owner/manager management screens, inactive store drafts, store rename and
archive/restore, email-bound manager/cashier invitations, self-service acceptance
at /join, staff suspension/restoration, and an immutable management activity log.
No invitation email is sent yet; invited staff must sign up with the matching email
and visit /join. Role changes, store reassignment, account deletion, CSV export,
wireless rewards, and Stripe checkout/webhooks remain unimplemented.

Applied workspace_management migration to development Supabase. Per-store expiry
now gates customer operations independently of business expiry. Owners can see
draft store metadata, but drafts cannot operate or receive invitations. Database
functions validate live identity, tenant membership, role, store assignment and
entitlement. Managers cannot invite managers or change owner access. Mutations are
serialized per business and audited; direct client writes to privileged tables
are denied. Following the Supabase guidance, authorization is enforced in the
database as well as the server UI, with explicit grants and restricted search paths.

Granted the owner-approved initial seven-day development access to NOK/store 1445
only, ending 2026-10-02 02:50:32 UTC (October 1, 10:50 p.m. Eastern). Recorded an
immutable development grant. This is not a subscription or promotional trial;
no payment, upgrade, other-store activation or email invitation was performed.

Verification: 25 code tests, TypeScript, and production build passed. Database
suites passed 31 foundation + 17 onboarding + 33 management assertions, with
synthetic fixtures rolled back. Browser check used the owner's signed-in Edge
session: management page and active store rendered; required store-name validation
worked; customer workspace navigation worked; desktop and 390px layouts inspected
with no horizontal overflow. Browser error/warning logs were empty at inspection.
No records were created or access changed through the browser. Real multi-browser
invitation acceptance/suspension testing remains pending; SQL tests are not a
substitute. See docs/TESTING-CHECKPOINTS.md for the next user test checkpoint.

Current security advisor has one warning: leaked-password protection is disabled.
This supersedes the earlier clean-advisor note. Official docs currently require
Pro or above; no upgrade was made. Performance advisor reports unused indexes
in the mostly empty development database; retained pending representative usage.

At that checkpoint, app changes remained local; not pushed or deployed. Supabase schema changes and the
single development grant are applied. Hiba is not ready for live customer data.

## September 30 — functional wireless workspace

Implemented role-specific premium dashboard navigation/overviews, customer profile
editing and archive/restore, gift catalogs and program settings, qualifying-line
cycles, phone-bill confirmations, approved handovers, requested supervisor reversals,
audited mutations, and owner CSV export. Database authorization and row locks enforce
store scope, live entitlement, idempotency and reward invariants. Following the
Supabase skill, security is enforced in the database, not just hidden UI controls.

Applied customer_rewards_workspace, reward_audit_hardening and
exclusive_bill_period_boundary to development Supabase. End dates are exclusive:
a period ending today is not current. Program changes affect new cycles only.

Verification: 31 code tests, route generation, TypeScript and production build pass;
111 database assertions pass with rolled-back fixtures. Owner browser walkthrough
verified customer create/edit, settings, enrollment, payment, handover and reversal,
with Supabase persistence and mobile layout checks. CSV browser download attempt
timed out; separate manager/cashier sessions and load/restore tests remain pending.
Synthetic browser fixtures are explicitly listed in docs/DELIVERY-STATUS.md.

Repository is now initialized against the existing private Masiddiquit/hiba history;
the app, migrations, tests and deployment documentation are prepared for GitHub.
No Vercel deployment, subscription purchase, live payment or access extension.
See docs/DELIVERY-STATUS.md for outstanding features; the full production SaaS is
not complete. Owner-controlled staging deployment instructions: docs/DEPLOYMENT.md.
