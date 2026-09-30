'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function WorkspaceNav({ businessId, canManage }: { businessId: string; canManage: boolean }) {
  const query = `?business=${encodeURIComponent(businessId)}`;
  const pathname = usePathname();
  const links = [{path:'/dashboard/overview',label:'Overview'},{path:'/dashboard',label:'Customers'},...(canManage ? [{path:'/dashboard/rewards',label:'Gifts & program'},{path:'/dashboard/manage',label:'Stores & team'}] : []),{path:'/join',label:'My invitations'}];
  return <nav aria-label="Workspace sections" className="workspace-navigation">{links.map(link=><Link key={link.path} href={`${link.path}${query}`} aria-current={pathname===link.path ? 'page' : undefined}>{link.label}</Link>)}</nav>;
}
