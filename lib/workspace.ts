import 'server-only';
import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { accessMode, validUuid } from '@/lib/access';
export async function workspace(requested?: string) {
  const client = await createClient();
  const { data: auth, error } = await client.auth.getUser();
  if (error || !auth.user) redirect('/login');
  if (requested && !validUuid(requested)) notFound();
  const { data: memberships, error: membershipError } = await client.from('business_memberships').select('business_id,role,display_name').eq('user_id', auth.user.id).eq('active', true);
  if (membershipError) throw new Error('Unable to load your workspace.');
  const member = requested ? memberships.find(m => m.business_id === requested) : memberships[0];
  if (!member) redirect('/onboarding');
  const { data: business, error: businessError } = await client.from('businesses').select('id,name,access_until').eq('id',member.business_id).maybeSingle();
  if (businessError) throw new Error('Unable to load your business.');
  if (!business) redirect('/dashboard');
  const mode = accessMode(member.role,business.access_until);
  if (mode === 'blocked') redirect('/dashboard');
  return { client, user:auth.user, member, business, mode, supervisor:member.role !== 'cashier' };
}
