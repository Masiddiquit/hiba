import type { ReactNode } from 'react';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { logout } from '@/app/auth/actions';
import { WorkspaceNav } from '@/components/workspace-nav';
export function WorkspaceShell({businessId,businessName,role,name,children}: {businessId:string;businessName:string;role:string;name?:string;children:ReactNode}) {
  return <div className="workspace workspace-premium"><aside className="workspace-sidebar"><Brand /><p className="sidebar-label">{businessName}</p><WorkspaceNav businessId={businessId} canManage={role!=='cashier'} /><div className="sidebar-bottom"><span className="pill">{role}</span><p>Thoughtful service.<br/>Every single visit.</p><Link href="/">Visit website ↗</Link></div></aside><div className="workspace-content"><header className="workspace-header"><span className="workspace-identity">{businessName}<small>{role} workspace</small></span><span className="workspace-user">{name}</span><form action={logout}><button className="button secondary small">Sign out</button></form></header><main id="main" className="workspace-main">{children}</main></div></div>;
}
