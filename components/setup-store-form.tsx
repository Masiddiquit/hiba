'use client';
import { useActionState } from 'react';
import { prepareStore } from '@/app/onboarding/actions';

export function SetupStoreForm({ businessId, store }: { businessId: string; store?: { id: string; name: string } }) {
  const [state, action, pending] = useActionState(prepareStore, {});
  return <form action={action} className="stack setup-store-form">
    <input type="hidden" name="businessId" value={businessId} />
    <input type="hidden" name="operation" value={store ? 'store.rename' : 'store.create'} />
    {store && <input type="hidden" name="id" value={store.id} />}
    <fieldset disabled={pending}>
      <label>{store ? 'Store name' : 'New store name'}<input name="name" defaultValue={store?.name ?? ''} required maxLength={120} placeholder="For example, Downtown" /></label>
      <button className="button secondary small" disabled={pending}>{pending ? 'Saving…' : store ? 'Save store name' : 'Add store'}</button>
    </fieldset>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    {state.success && <p className="notice" role="status">{state.success}</p>}
  </form>;
}
