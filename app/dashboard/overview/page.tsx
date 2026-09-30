import Link from 'next/link';
import { workspace } from '@/lib/workspace';
import { WorkspaceShell } from '@/components/workspace-shell';
export const dynamic='force-dynamic';
export const metadata={title:'Overview'};
export default async function Overview({searchParams}:{searchParams:Promise<{business?:string}>}){
  const w=await workspace((await searchParams).business);
  const [customers,waiting,handed,stores,queue,requests]=await Promise.all([
    w.client.from('customers').select('id',{count:'exact',head:true}).eq('business_id',w.business.id).is('archived_at',null),
    w.client.from('reward_payments').select('id',{count:'exact',head:true}).eq('business_id',w.business.id).is('claimed_at',null),
    w.client.from('reward_payments').select('id',{count:'exact',head:true}).eq('business_id',w.business.id).not('claimed_at','is',null),
    w.client.from('stores').select('id,name,access_until').eq('business_id',w.business.id).is('archived_at',null),
    w.client.from('reward_payments').select('id,customer_id,primary_gift_name,confirmed_at').eq('business_id',w.business.id).is('claimed_at',null).order('confirmed_at').limit(8),
    w.client.from('reward_payments').select('id,customer_id,reversal_reason,claimed_at').eq('business_id',w.business.id).not('reversal_requested_at','is',null).order('claimed_at',{ascending:false}).limit(8),
  ]);
  if([customers,waiting,handed,stores,queue,requests].some(r=>r.error))throw new Error('Dashboard could not be loaded.');
  const role=w.member.role;
  const heading=role==='owner'?'Your business, at a glance.':role==='manager'?'A clear view of your stores.':'Make the next visit count.';
  const description=role==='owner'?'Manage your stores, support your team, and see the rewards waiting for customers.':role==='manager'?'Prepare gifts, support cashiers, and review the exceptions that need your attention.':'Find your customer, confirm their paid bill, and put a thoughtful gift in their hands.';
  const q=`?business=${w.business.id}`;
  return <WorkspaceShell businessId={w.business.id} businessName={w.business.name} role={role} name={w.member.display_name}>
    <div className="workspace-title"><div><p className="eyebrow">Your everyday workspace</p><h1>{heading}</h1><p className="muted">{w.member.display_name} · {w.business.name}</p></div><span className="pill">{w.mode==='active'?'Access active':'Read-only grace'}</span></div>
    <section className="workspace-welcome"><div><h2>A little gratitude goes a long way.</h2><p>{description}</p></div><Link className="button" href={`/dashboard${q}`}>Find a customer ↗</Link></section>
    <div className="metric-grid">{[['Customers',customers.count,'Active customer accounts'],['Gifts waiting',waiting.count,'Ready for a return visit'],['Gifts handed over',handed.count,'Recorded across all time'],['Accessible stores',stores.data?.filter(s=>s.access_until&&Date.parse(s.access_until)>Date.now()).length,'With current access']].map(([label,count,note])=><section className="metric" key={String(label)}><small>{label}</small><strong>{count??0}</strong><span>{note}</span></section>)}</div>
    <div className="detail-grid"><section className="panel"><div className="section-title"><h2>Waiting for a little thank-you</h2><span className="pill">Oldest 8</span></div>{queue.data?.length?queue.data.map(p=><div className="receipt" key={p.id}><Link className="directory-link" href={`/dashboard/customers/${p.customer_id}${q}`}>{p.primary_gift_name} · Open customer ↗</Link><p className="muted">Payment recorded {new Date(p.confirmed_at).toLocaleDateString('en-US',{timeZone:'UTC'})}</p></div>):<div className="empty-state"><span aria-hidden>◇</span><h3>Nothing waiting right now</h3><p>Confirmed payments appear here until their gifts are handed over.</p></div>}</section><section className="panel"><h2>{w.supervisor?'Your next actions':'At the counter'}</h2><div className="detail-stack">{w.supervisor?<><Link className="text-link" href={`/dashboard/rewards${q}`}>Manage gifts & cycle settings ↗</Link><Link className="text-link" href={`/dashboard/manage${q}`}>Manage stores & your team ↗</Link>{requests.data?.map(p=><div key={p.id} className="reward-empty"><Link href={`/dashboard/customers/${p.customer_id}${q}`}>Review reversal request ↗</Link><p>{p.reversal_reason}</p></div>)}{role==='owner'&&<Link className="text-link" href={`/dashboard/export${q}`}>Export customer directory (CSV) ↓</Link>}</>:<><p className="muted">1. Find or add the household account.<br/>2. Confirm payment in your POS.<br/>3. Open the customer and record the bill period.<br/>4. Claim only after handing over the gift.</p><p className="fineprint">Need to correct a handover? Request a manager reversal within 30 minutes.</p></>}</div></section></div>
    <p className="development-note">Development access is not a paid subscription. Payment checkout remains disabled. Figures reflect only the records your role can access.</p>
  </WorkspaceShell>;
}
