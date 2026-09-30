'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { signup } from '@/app/signup/actions';
export function SignupForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(signup, {});
  return <form action={action} className="stack">
    <label htmlFor="signup-email">Your email<input id="signup-email" name="email" type="email" autoComplete="email" maxLength={254} required /></label>
    <label htmlFor="signup-password">Create a password<input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} aria-describedby="password-help" required /></label>
    <p id="password-help" className="fineprint">Use 12–128 characters. A long, unique passphrase works well.</p>
    <label htmlFor="signup-confirm">Confirm password<input id="signup-confirm" name="confirm_password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    {state.success && <p className="notice" role="status">{state.success}</p>}
    {!configured && <p className="notice">Registration setup is pending for this environment.</p>}
    <button className="button" disabled={pending || !configured}>{pending ? 'Creating your account…' : 'Create my account'} <span aria-hidden="true">↗</span></button>
    <p className="fineprint">Already have an account? <Link href="/login">Log in</Link>. Already signed in? <Link href="/onboarding">Continue setup</Link>.</p>
    <p className="fineprint">Invited to a team? Register with the invited email, confirm it, then open <Link href="/join">My invitations</Link>. Development preview: signup does not start a subscription or trial. Paid checkout is not connected.</p>
  </form>;
}
