'use client';
import { useActionState } from 'react';
import { createCustomer } from '@/app/dashboard/actions';

export function CustomerForm({ businessId, stores }: { businessId: string; stores: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createCustomer, {});
  return <form action={action} className="stack"><input type="hidden" name="businessId" value={businessId} />
    <label htmlFor="customer-store">Store<select id="customer-store" name="storeId" required defaultValue={stores.length === 1 ? stores[0].id : ''}><option value="" disabled>Select a store</option>{stores.map(store => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>
    <label htmlFor="customer-name">Customer name<input id="customer-name" name="name" autoComplete="name" required maxLength={120} /></label>
    <label htmlFor="customer-phone">Primary phone number<input id="customer-phone" name="primaryPhone" type="tel" autoComplete="tel" placeholder="+1 212 555 0100" required maxLength={40} aria-describedby="phone-help" /></label><p className="field-help" id="phone-help">Include the country code. This number identifies the household account.</p>
    <label htmlFor="customer-lines">Number of lines<input id="customer-lines" name="lineCount" type="number" min={1} max={2147483647} step={1} defaultValue={1} required /></label>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}{state.success && <p className="notice" role="status">{state.success}</p>}
    <button className="button" disabled={pending || !stores.length}>{pending ? 'Saving…' : 'Add customer'}</button>
    <p className="fineprint">Adding a customer does not confirm a payment or issue a reward.</p>
  </form>;
}
