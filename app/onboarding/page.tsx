import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brand } from '@/components/brand';
import { BusinessSetupForm } from '@/components/business-setup-form';
import { createClient } from '@/lib/supabase/server';
import { logout } from '@/app/auth/actions';
import { supabaseConfig } from '@/lib/supabase/config';
import { PricingOptions } from '@/components/pricing-options';
import { SetupStoreForm } from '@/components/setup-store-form';
import '../signup/signup.css';
export const metadata = { title: 'Set up your business', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function Onboarding({ searchParams }: { searchParams: Promise<{ step?: string }> }) {
  if (!supabaseConfig()) redirect('/login');
  const client = await createClient();
  const { data: auth, error } = await client.auth.getUser();
  if (error || !auth.user) redirect('/login');
  const { data: setup, error: setupError } = await client.from('business_onboarding').select('owner_name,business_name,store_name,business_id').eq('user_id', auth.user.id).maybeSingle();
  if (setupError) throw new Error('Your setup could not be loaded.');
  if (!setup) {
    const [invites, memberships] = await Promise.all([
      client.from('team_invitations').select('id').eq('email', (auth.user.email ?? '').toLowerCase()).is('accepted_at', null).is('revoked_at', null).gt('expires_at', new Date().toISOString()).limit(1),
      client.from('business_memberships').select('business_id').eq('user_id', auth.user.id).eq('active', true).limit(1),
    ]);
    if (invites.error || memberships.error) throw new Error('Account setup could not be loaded.');
    if (invites.data.length) redirect('/join');
    if (memberships.data.length) redirect('/dashboard');
  }
  const editing = (await searchParams).step === 'business';
  const [stores, grants] = setup ? await Promise.all([
    client.from('stores').select('id,name,access_until').eq('business_id', setup.business_id).is('archived_at', null).order('created_at'),
    client.from('development_access_grants').select('expires_at').eq('business_id', setup.business_id).gt('expires_at', new Date().toISOString()).order('expires_at', { ascending: false }).limit(1),
  ]) : [{ data: [], error: null }, { data: [], error: null }];
  if (stores.error || grants.error) throw new Error('Your stores could not be loaded.');
  const developmentExpiry = grants.data?.[0]?.expires_at;
  const expiryLabel = developmentExpiry ? new Date(developmentExpiry).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) : null;
  return <div className="workspace"><header className="workspace-header"><Brand /><span className="workspace-tag">Business setup</span><form action={logout}><button className="button secondary small">Sign out</button></form></header><main id="main" className="workspace-main">
    <p className="eyebrow">Welcome to Hiba</p><h1>{setup ? editing ? 'Your stores, your way.' : 'Your business is saved.' : 'Let’s make it yours.'}</h1>
    <ol className="setup-progress"><li>01 · Account created</li><li aria-current={!setup || editing ? 'step' : undefined}>{setup ? <Link href="/onboarding?step=business">02 · Business setup</Link> : '02 · Business setup'}</li><li aria-current={setup && !editing ? 'step' : undefined}>{setup ? <Link href="/onboarding">03 · Subscription</Link> : '03 · Subscription'}</li></ol>
    <section className="panel setup-panel">{!auth.user.email_confirmed_at ? <><h2>Check your email</h2><p>Confirm your email address before setting up your business, then return here.</p></> : setup ? <>
      <h2>{editing ? 'Business & stores' : `Welcome, ${setup.owner_name}.`}</h2>
      <dl className="setup-receipt"><dt>Business</dt><dd>{setup.business_name}</dd><dt>Stores</dt><dd>{stores.data?.length ?? 0} saved</dd><dt>Status</dt><dd>{developmentExpiry ? 'Temporary development access active' : 'Setup saved · Subscription not activated by setup'}</dd></dl>
      {developmentExpiry && <p className="notice">Your approved development access ends {expiryLabel} (New York time). No card, payment or automatic renewal. New stores added during your approved business access period share its existing expiry; adding a store does not restart it.</p>}
      <ul className="setup-store-list">{stores.data?.map(store => <li key={store.id}><div className="setup-store-heading"><strong>{store.name}</strong><span className="pill">{store.access_until && new Date(store.access_until).getTime() > Date.now() ? 'Active access' : 'Inactive draft'}</span></div>{editing && <details><summary>Edit store name</summary><SetupStoreForm businessId={setup.business_id} store={store} /></details>}</li>)}</ul>
      {editing ? <>
        <h3>Add another store</h3><p className="fineprint">Save each location here. This does not charge you or activate a paid subscription.</p>
        <SetupStoreForm businessId={setup.business_id} />
        <div className="setup-actions"><Link className="button" href="/onboarding">Continue to subscription →</Link>{developmentExpiry && <Link className="text-link" href="/dashboard">Open your workspace ↗</Link>}</div>
      </> : <>
        <Link className="text-link" href="/onboarding?step=business">← Back to business setup / add stores</Link>
        <PricingOptions />
        <p className="notice">Stripe checkout is not connected yet. No payment has been taken by this setup flow. Store access requires a separate active subscription or approved entitlement.</p>
        <p className="fineprint">The 60-day trial will be available only with an approved coupon at checkout. Creating an account does not start a trial.</p>
        <Link className="button" href="/dashboard">{developmentExpiry ? 'Continue with development access →' : 'Open your workspace ↗'}</Link>
      </>}
    </> : <><h2>Your business & first store</h2><p className="muted">You’ll be the owner. No administrator needs to create your login.</p><BusinessSetupForm /></>}</section>
  </main></div>;
}
