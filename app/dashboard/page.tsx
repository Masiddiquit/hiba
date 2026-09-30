import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brand } from '@/components/brand';
import { WorkspaceShell } from '@/components/workspace-shell';
import { CustomerForm } from '@/components/customer-form';
import { createClient } from '@/lib/supabase/server';
import { supabaseConfig } from '@/lib/supabase/config';
import { accessMode, escapeLike } from '@/lib/access';
import { normalizePhone } from '@/customer-validation';
import { logout } from '@/app/auth/actions';

export const metadata = { title: 'Customers' };
export const dynamic = 'force-dynamic';
type Params = { business?: string; q?: string; page?: string; archived?: string };

export default async function Dashboard({ searchParams }: { searchParams: Promise<Params> }) {
  if (!supabaseConfig()) redirect('/login');
  const client = await createClient();
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) redirect('/login');
  const query = await searchParams;
  const [memberships, businesses] = await Promise.all([
    client.from('business_memberships').select('business_id,role').eq('user_id', auth.user.id).eq('active', true),
    client.from('businesses').select('id,name,access_until').order('name'),
  ]);
  if (memberships.error || businesses.error) throw new Error('Workspace could not be loaded.');
  if (!memberships.data.length) redirect('/onboarding');
  const available = businesses.data.filter(business => memberships.data.some(m => m.business_id === business.id));
  const business = typeof query.business === 'string' ? available.find(b => b.id === query.business) : available[0];
  const membership = memberships.data.find(m => m.business_id === business?.id);
  const mode = business && membership ? accessMode(membership.role, business.access_until) : 'blocked';
  const header = <header className="workspace-header"><Brand /><span className="workspace-tag">Store workspace</span><form action={logout}><button className="button secondary small">Sign out</button></form></header>;
  if (!business || !membership || mode === 'blocked') {
    return <div className="workspace">{header}<main id="main" className="workspace-main"><p className="eyebrow">Workspace access</p><h1>Your account is signed in.</h1><section className="panel"><h2>No accessible workspace</h2><p>This account needs an active business membership and subscription access. Staff also need a store assignment. If access recently expired, ask your business owner to review it.</p><p className="muted">Signing up does not start a trial or paid subscription.</p>{memberships.data.some(m => m.role === 'owner') && <p><Link className="text-link" href="/onboarding">View your business setup and subscription options ↗</Link></p>}{query.business && <Link href="/dashboard" className="text-link">Return to your available workspaces</Link>}</section></main></div>;
  }
  const stores = await client.from('stores').select('id,name,archived_at,access_until').eq('business_id', business.id).order('name');
  if (stores.error) throw new Error('Stores could not be loaded.');
  const search = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  const rawPage = Number(query.page);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 10000 ? rawPage : 1;
  let customerQuery = client.from('customers').select('id,name,primary_phone,line_count,store_id').eq('business_id', business.id)
  customerQuery = query.archived === 'true' && membership.role !== 'cashier' ? customerQuery.not('archived_at','is',null) : customerQuery.is('archived_at',null);
  let searchError = '';
  if (search.startsWith('+')) {
    try { customerQuery = customerQuery.eq('primary_phone', normalizePhone(search)); }
    catch { searchError = 'For phone lookup, enter the full number with country code.'; }
  } else if (search) customerQuery = customerQuery.ilike('name', `%${escapeLike(search)}%`);
  const customers = searchError ? { data: [], error: null } : await customerQuery.order('created_at', { ascending: false }).order('id').range((page - 1) * 50, page * 50);
  if (customers.error) throw new Error('Customers could not be loaded.');
  const rows = customers.data ?? [];
  const showingArchived = query.archived === 'true' && membership.role !== 'cashier';
  const pageHref = (number: number) => `/dashboard?${new URLSearchParams({ business: business.id, q: search, archived: String(showingArchived), page: String(number) })}`;
  return <WorkspaceShell businessId={business.id} businessName={business.name} role={membership.role}>
    <div className="workspace-title"><div><p className="eyebrow">{membership.role} workspace</p><h1>{business.name}</h1><p className="muted">Customer directory · Your permitted stores only</p></div><span className="pill">{mode === 'read-only' ? 'Read-only grace period' : 'Active access'}</span></div>
    {available.length > 1 && <form method="get" className="search-form"><label htmlFor="business">Business<select id="business" name="business" defaultValue={business.id}>{available.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label><button className="button secondary small">Switch workspace</button></form>}
    {mode === 'read-only' && <p className="notice">Your subscription has expired. Owner read-only access ends three days after expiry. Changes are blocked. Use the CSV export on your overview to retain your customer directory.</p>}
    <div className="workspace-grid"><section className="panel"><div className="section-title"><h2>{showingArchived ? 'Archived customers' : 'Customers'}</h2>{membership.role !== 'cashier' && <Link className="text-link" href={`/dashboard?business=${business.id}&archived=${!showingArchived}`}>{showingArchived ? 'Show active' : 'Show archived'}</Link>}</div><form method="get" className="search-form"><input name="business" type="hidden" value={business.id} /><input name="archived" type="hidden" value={String(showingArchived)} /><label htmlFor="customer-search">Search by name or full phone number<input id="customer-search" name="q" defaultValue={search} maxLength={120} placeholder="Name or +1 212 555 0100" /></label><button className="button secondary small">Search</button>{search && <Link className="text-link" href={`/dashboard?business=${business.id}&archived=${showingArchived}`}>Clear</Link>}</form>
      {searchError && <p className="notice error" role="alert">{searchError}</p>}
      {rows.length ? <div className="table-scroll"><table><caption className="sr-only">Customers accessible to your account, page {page}</caption><thead><tr><th scope="col">Customer</th><th scope="col">Phone</th><th scope="col">Lines</th><th scope="col">Store</th></tr></thead><tbody>{rows.slice(0, 50).map(customer => <tr key={customer.id}><td><Link className="directory-link" href={`/dashboard/customers/${customer.id}?business=${business.id}`}><span className="avatar" aria-hidden>{customer.name.slice(0,1).toUpperCase()}</span>{customer.name} ↗</Link></td><td className="phone">{customer.primary_phone}</td><td>{customer.line_count}</td><td>{stores.data.find(s => s.id === customer.store_id)?.name ?? 'Store'}</td></tr>)}</tbody></table></div> : <div className="empty-state"><span aria-hidden="true">◎</span><h3>{search ? 'No matching customers' : 'Your customer directory starts here'}</h3><p>{search ? 'Try their name or full international phone number.' : 'Add your first customer using their name, primary phone number, and line count.'}</p></div>}
      <nav className="pagination" aria-label="Customer pages">{page > 1 && <Link className="text-link" href={pageHref(page - 1)}>← Previous</Link>}<span>Page {page}</span>{rows.length > 50 && <Link className="text-link" href={pageHref(page + 1)}>Next →</Link>}</nav>
    </section><aside className="panel"><h2>Add a customer</h2>{mode === 'active' && stores.data.some(s => !s.archived_at && accessMode(membership.role, s.access_until) === 'active') ? <CustomerForm key={business.id} businessId={business.id} stores={stores.data.filter(s => !s.archived_at && accessMode(membership.role, s.access_until) === 'active')} /> : <p className="muted">Customer creation requires active business and store access, plus your store assignment.</p>}</aside></div>
    <p className="development-note">Development preview: use synthetic customer details only. Open a customer to edit their details, manage their reward cycle, and record gift handovers. Payments in Hiba do not charge a card or connect to your POS. Subscription checkout is not enabled.</p>
  </WorkspaceShell>;
}
