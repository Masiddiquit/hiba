'use client';
import { useActionState, type ReactNode } from 'react';
import { runOperation } from '@/app/dashboard/operations';
export function OperationForm({target,operation,label,children,confirm}: {target:string;operation:string;label:string;children?:ReactNode;confirm?:string}) {
  const [state,action,pending] = useActionState(runOperation,{});
  return <form action={action} className="operation-form"><input type="hidden" name="target" value={target}/><input type="hidden" name="operation" value={operation}/><fieldset disabled={pending}>{children}{confirm && <label className="confirm-row"><input type="checkbox" name="confirmed" value="true" required/>{confirm}</label>}<button className="button small" disabled={pending}>{pending?'Saving…':label}</button></fieldset>{state.error && <p className="notice error" role="alert">{state.error}</p>}{state.success && <p className="notice" role="status">{state.success}</p>}</form>;
}
