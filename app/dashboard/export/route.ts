import { createClient } from '@/lib/supabase/server';
import { accessMode,validUuid } from '@/lib/access';
import { csvCell } from '@/lib/csv';
export const dynamic='force-dynamic';
export async function GET(request:Request){
  const business=new URL(request.url).searchParams.get('business');
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
  if(!business||!validUuid(business))return new Response('Invalid business.',{status:400,headers});
  const client=await createClient(),{data:auth,error}=await client.auth.getUser();
  if(error||!auth.user)return new Response('Sign in required.',{status:401,headers});
  const [m,b]=await Promise.all([client.from('business_memberships').select('role,active').eq('business_id',business).eq('user_id',auth.user.id).maybeSingle(),client.from('businesses').select('access_until').eq('id',business).maybeSingle()]);
  if(m.error||b.error)return new Response('Export unavailable.',{status:503,headers});
  if(m.data?.role!=='owner'||!m.data.active||!b.data||accessMode('owner',b.data.access_until)==='blocked')return new Response('Owner access required.',{status:403,headers});
  const lines=[['Name','Primary phone','Lines','Store ID','Created UTC','Archived UTC'].map(csvCell).join(',')];
  // Keyset pagination avoids silent API row-limit truncation and unstable offsets.
  let cursor:string|undefined;
  for(let batch=0;batch<100;batch++){
    let query=client.from('customers').select('id,name,primary_phone,line_count,store_id,created_at,archived_at').eq('business_id',business).order('id').limit(1000);
    if(cursor)query=query.gt('id',cursor);
    const result=await query;
    if(result.error)return new Response('Export interrupted. Please retry.',{status:503,headers});
    for(const c of result.data)lines.push([c.name,c.primary_phone,c.line_count,c.store_id,c.created_at,c.archived_at].map(csvCell).join(','));
    if(result.data.length<1000)return new Response('\uFEFF'+lines.join('\r\n'),{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="hiba-customers.csv"'}});
    cursor=result.data[result.data.length-1].id;
  }
  return new Response('Export exceeds 100,000 rows. A background export is required; no partial file was returned.',{status:413,headers});
}
