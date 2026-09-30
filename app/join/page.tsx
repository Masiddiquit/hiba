import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/brand';
import { AcceptInvitationForm } from '@/components/accept-invitation-form';
import { createClient } from '@/lib/supabase/server';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My invitations', robots: { index: false, follow: false } };
export default async function Invitations() {
  const client = await createClient();
  const { data: auth } = await client.auth.getUser();
  const invitations = auth.user?.email ? await client.from('team_invitations').select('id,business_name,store_name,role,expires_at').eq('email', auth.user.email.toLowerCase()).is('revoked_at', null).is('accepted_at', null).gt('expires_at', new Date().toISOString()) : null;
  if (invitations?.error) throw new Error('Invitations could not be loaded.');
  return <><PublicHeader /><main id="main" className="page-width editorial"><p className="eyebrow">Your own login. Your team’s workspace.</p><h1>My invitations</h1>{!auth.user ? <><p>Register or log in with the exact email your owner or manager invited. Confirm your email, then return here.</p><div className="button-row"><Link className="button" href="/signup">Create account</Link><Link className="text-link" href="/login">Log in</Link></div></> : <><p>Only invitations for your verified email are shown. Accepting joins an existing business; you do not need to create a business or buy a subscription yourself.</p>{invitations?.data.length ? invitations.data.map(invitation => <section className="panel" key={invitation.id}><h2>{invitation.business_name}</h2><p>{invitation.role} · {invitation.store_name}</p><p className="fineprint">Expires {new Date(invitation.expires_at).toLocaleDateString('en-US', { timeZone: 'UTC' })} (UTC)</p><AcceptInvitationForm id={invitation.id} /></section>) : <p className="notice">No pending invitations for this account. Ask your owner or manager to check the invited email or create a new invitation.</p>}<div className="button-row"><Link className="text-link" href="/dashboard">Go to my workspace ↗</Link></div></>}</main><PublicFooter /></>;
}
