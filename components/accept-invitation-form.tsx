'use client';
import { useActionState } from 'react';
import { acceptInvitation } from '@/app/join/actions';
export function AcceptInvitationForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(acceptInvitation, {});
  return <form action={action} className="stack"><input type="hidden" name="invitationId" value={id} />{state.error && <p className="notice error" role="alert">{state.error}</p>}<button className="button small" disabled={pending}>{pending ? 'Joining…' : 'Accept invitation'}</button></form>;
}
