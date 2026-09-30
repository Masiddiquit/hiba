'use client';
import { useActionState, type ReactNode } from 'react';
import { manageWorkspace } from '@/app/dashboard/manage/actions';
export function ManagementForm({ businessId, operation, targetId, active, label, children, confirm }: { businessId: string; operation: string; targetId?: string; active?: boolean; label: string; children?: ReactNode; confirm?: string }) {
  const [state, action, pending] = useActionState(manageWorkspace, {});
  return <form action={action} className="stack management-form">
    <input type="hidden" name="businessId" value={businessId} /><input type="hidden" name="operation" value={operation} />
    {targetId && <input type="hidden" name="id" value={targetId} />}{active !== undefined && <input type="hidden" name="active" value={String(active)} />}
    <fieldset disabled={pending}>{children}{confirm && <label className="confirm-row"><input type="checkbox" required />{confirm}</label>}<button className="button secondary small" disabled={pending}>{pending ? 'Saving…' : label}</button></fieldset>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}{state.success && <p className="notice" role="status">{state.success}</p>}
  </form>;
}
