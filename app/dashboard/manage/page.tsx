import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brand } from '@/components/brand';
import { WorkspaceShell } from '@/components/workspace-shell';
import { ManagementForm } from '@/components/management-form';
import { logout } from '@/app/auth/actions';
import { createClient } from '@/lib/supabase/server';
import { accessMode } from '@/lib/access';
import './management.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Stores & team', robots: { index: false, follow: false } };
const date = (value: string) => new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });

export default async function ManagePage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const client = await createClient();
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) redirect('/login');
  const query = await searchParams;
  const { data: memberships, error } = await client.from('business_memberships').select('business_id,role').eq('user_id', auth.user.id).eq('active', true);
  if (error) throw new Error('Team access could not be loaded.');
  const membership = typeof query.business === 'string' ? memberships.find(m => m.business_id === query.business) : memberships.find(m => m.role !== 'cashier');
  if (!membership || !['owner', 'manager'].includes(membership.role)) redirect('/dashboard');
  const businessId = membership.business_id;
  const [business, stores, team, assignments, invitations, events, grants] = await Promise.all([
    client.from('businesses').select('name,access_until').eq('id', businessId).maybeSingle(),
    client.from('stores').select('id,name,archived_at,access_until').eq('business_id', businessId).order('created_at'),
    client.from('business_memberships').select('user_id,role,active,display_name').eq('business_id', businessId).order('created_at'),
    client.from('staff_store_access').select('user_id,store_id').eq('business_id', businessId),
    client.from('team_invitations').select('id,email,display_name,role,store_name,expires_at,revoked_at,accepted_at').eq('business_id', businessId).order('created_at', { ascending: false }).limit(50),
    client.from('workspace_events').select('id,action,actor_id,occurred_at').eq('business_id', businessId).order('occurred_at', { ascending: false }).limit(20),
    client.from('development_access_grants').select('store_id,expires_at').eq('business_id', businessId).order('granted_at', { ascending: false }).limit(20),
  ]);
  if ([business, stores, team, assignments, invitations, events, grants].some(r => r.error)) throw new Error('Management details could not be loaded.');
  if (!business.data) redirect('/dashboard');
  const mode = accessMode(membership.role, business.data.access_until);
  const owner = membership.role === 'owner';
  const activeStores = (stores.data ?? []).filter(s => !s.archived_at && accessMode(membership.role, s.access_until) === 'active');
  const editable = mode === 'active';
  return <WorkspaceShell businessId={businessId} businessName={business.data.name} role={membership.role}>
    <p className="eyebrow">{membership.role} controls</p><h1>Stores & team</h1><p className="muted">Your people. Their own logins. Clear store access.</p>
    {!editable && <p className="notice">Read-only grace period. Changes and invitations are blocked.</p>}
    {grants.data?.some(g => new Date(g.expires_at).getTime() > Date.now()) && <p className="notice">Temporary development access is enabled for approved stores. Each store’s access is shown below. This is not a paid subscription or the customer trial. Use synthetic customer details only.</p>}
    <div className="management-grid"><section className="panel"><h2>Stores</h2><p className="fineprint">New stores are inactive drafts unless covered by an approved business development grant. Covered stores share that grant’s existing expiry. No payment is taken here. Archiving preserves records and does not cancel billing.</p>
      {stores.data?.map(store => <article key={store.id} className="management-item"><div className="item-heading"><h3>{store.name}</h3><span className="pill">{store.archived_at ? 'Archived' : accessMode(membership.role, store.access_until) === 'active' ? 'Active access' : store.access_until ? 'Access expired' : 'Inactive draft'}</span></div>
        {owner && editable && <details><summary>Manage this store</summary><ManagementForm businessId={businessId} operation="store.rename" targetId={store.id} label="Save name"><label>Store name<input name="name" defaultValue={store.name} required maxLength={120} /></label></ManagementForm><ManagementForm businessId={businessId} operation={store.archived_at ? 'store.restore' : 'store.archive'} targetId={store.id} label={store.archived_at ? 'Restore store' : 'Archive store'} confirm={store.archived_at ? 'Restore this store without extending its access.' : 'Stop staff activity here and revoke its pending invitations. Keep existing records.'} /></details>}
      </article>)}
      {owner && editable && <details className="management-item"><summary>Add a store</summary><ManagementForm businessId={businessId} operation="store.create" label="Save store"><label>New store name<input name="name" required maxLength={120} placeholder="For example, Northside" /></label></ManagementForm></details>}
    </section><section className="panel"><h2>Invite your team</h2><p className="muted">{owner ? 'Invite a manager or cashier to one active store.' : 'Invite cashiers to an active store you manage.'}</p>
      {editable && activeStores.length ? <ManagementForm businessId={businessId} operation="invitation.create" label="Create invitation"><label>Staff name<input name="name" required maxLength={120} autoComplete="off" /></label><label>Staff email<input name="email" type="email" required maxLength={254} autoComplete="off" /></label><label>Role<select name="role" defaultValue="cashier"><option value="cashier">Cashier</option>{owner && <option value="manager">Manager</option>}</select></label><label>Store<select name="store_id">{activeStores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label></ManagementForm> : <p className="notice">Invitations require active business and store access.</p>}
      <p className="fineprint">Invitation emails are not connected yet. After saving, ask the person to sign up with the invited email and visit <Link href="/join">My invitations</Link>. Only that verified email can accept; invitations expire after 7 days. No password sharing.</p>
    </section></div>
    <section className="panel management-section"><h2>Team members</h2><p className="fineprint">Suspending blocks business access without deleting the person’s account or history. Owners cannot be suspended here. Store reassignment and role changes are coming next.</p>
      <div className="team-grid">{team.data?.map(member => <article className="management-item" key={member.user_id}><h3>{member.display_name}{member.user_id === auth.user.id ? ' (you)' : ''}</h3><p>{member.role} · {member.active ? 'Active' : 'Suspended'}</p><p className="fineprint">{member.role === 'owner' ? 'All business stores' : assignments.data?.filter(a => a.user_id === member.user_id).map(a => stores.data?.find(s => s.id === a.store_id)?.name ?? 'Store').join(', ') || 'No store assigned'}</p>{editable && member.user_id !== auth.user.id && member.role !== 'owner' && (owner || member.role === 'cashier') && <ManagementForm businessId={businessId} operation="staff.status" targetId={member.user_id} active={!member.active} label={member.active ? 'Suspend access' : 'Restore access'} confirm={member.active ? 'Block this person’s business access and revoke invitations they created.' : 'Restore their existing role and store access.'} />}</article>)}</div>
    </section>
    <section className="panel management-section"><h2>Recent invitations</h2><p className="fineprint">Most recent 50 invitations.</p>{!invitations.data?.length && <p className="muted">No invitations yet.</p>}{invitations.data?.map(invitation => { const pending = !invitation.accepted_at && !invitation.revoked_at && new Date(invitation.expires_at).getTime() > Date.now(); return <article className="management-item" key={invitation.id}><h3>{invitation.display_name}</h3><p className="invitation-email">{invitation.email}</p><p className="fineprint">{invitation.role} · {invitation.store_name} · {invitation.accepted_at ? 'Accepted' : invitation.revoked_at ? 'Revoked' : pending ? `Expires ${date(invitation.expires_at)} (UTC)` : 'Expired'}</p>{pending && editable && <ManagementForm businessId={businessId} operation="invitation.revoke" targetId={invitation.id} label="Revoke invitation" confirm="Prevent this invitation from being accepted." />}</article>; })}</section>
    {owner && <section className="panel management-section"><h2>Recent management activity</h2><p className="fineprint">Most recent 20 actions. Records cannot be edited by staff.</p>{events.data?.length ? <ul className="activity-list">{events.data.map(event => <li key={event.id}><span>{event.action.replaceAll('.', ' · ')}</span><span>{team.data?.find(m => m.user_id === event.actor_id)?.display_name ?? 'Team member'} · {date(event.occurred_at)} UTC</span></li>)}</ul> : <p className="muted">Your management actions will appear here.</p>}</section>}
  </WorkspaceShell>;
}
