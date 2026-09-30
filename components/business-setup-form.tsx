'use client';
import { useActionState } from 'react';
import { setupBusiness } from '@/app/onboarding/actions';
export function BusinessSetupForm() {
  const [state, action, pending] = useActionState(setupBusiness, {});
  return <form action={action} className="stack">
    <label htmlFor="owner-name">Your name<input id="owner-name" name="owner_name" autoComplete="name" maxLength={120} required /></label>
    <label htmlFor="business-name">Business name<input id="business-name" name="business_name" autoComplete="organization" maxLength={120} required /></label>
    <label htmlFor="store-name">First store name<input id="store-name" name="store_name" placeholder="For example, Downtown" maxLength={120} required /></label>
    <p className="fineprint">One business can have multiple stores. Additional-store setup and billing are being built.</p>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    <button className="button" disabled={pending}>{pending ? 'Setting up your business…' : 'Create my business'}</button>
    <p className="fineprint">This saves your setup only. It does not charge you, activate store access, or start a trial.</p>
  </form>;
}
