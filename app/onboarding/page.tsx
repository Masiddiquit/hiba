import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brand } from '@/components/brand';
import { BusinessSetupForm } from '@/components/business-setup-form';
import { createClient } from '@/lib/supabase/server';
import { logout } from '@/app/auth/actions';
import { supabaseConfig } from '@/lib/supabase/config';
import { PricingOptions } from '@/components/pricing-options';
import '../signup/signup.css';
export const metadata = { title: 'Set up your business', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function Onboarding() {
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
  return <div className="workspace"><header className="workspace-header"><Brand /><span className="workspace-tag">Business setup</span><form action={logout}><button className="button secondary small">Sign out</button></form></header><main id="main" className="workspace-main">
    <p className="eyebrow">Welcome to Hiba</p><h1>{setup ? 'Your business is saved.' : 'Let’s make it yours.'}</h1>
    <ol className="setup-progress"><li>01 · Account created</li><li aria-current={!setup ? 'step' : undefined}>02 · Business setup</li><li aria-current={setup ? 'step' : undefined}>03 · Subscription</li></ol>
    <section className="panel setup-panel">{!auth.user.email_confirmed_at ? <><h2>Check your email</h2><p>Confirm your email address before setting up your business, then return here.</p></> : setup ? <>
      <h2>Welcome, {setup.owner_name}.</h2><dl className="setup-receipt"><dt>Business</dt><dd>{setup.business_name}</dd><dt>First store</dt><dd>{setup.store_name}</dd><dt>Status</dt><dd>Setup saved · Subscription not activated by setup</dd></dl>
      <PricingOptions />
      <p className="notice">Stripe checkout is not connected yet. No payment has been taken by this setup flow. Store access requires a separate active subscription or approved entitlement.</p>
      <p className="fineprint">The 60-day trial will be available only with an approved coupon at checkout. Creating an account does not start a trial.</p>
      <Link className="text-link" href="/dashboard">Open your workspace ↗</Link>
    </> : <><h2>Your business & first store</h2><p className="muted">You’ll be the owner. No administrator needs to create your login.</p><BusinessSetupForm /></>}</section>
  </main></div>;
}
