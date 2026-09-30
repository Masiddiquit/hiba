'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { login } from '@/app/auth/actions';

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  return <form action={action} className="stack">
    <label htmlFor="email">Email address<input id="email" name="email" type="email" autoComplete="username" maxLength={254} placeholder="you@yourstore.com" required /></label>
    <label htmlFor="password">Password<input id="password" name="password" type="password" autoComplete="current-password" maxLength={1024} required /></label>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    {!configured && <p className="notice">Login setup is pending. Your administrator needs to configure the connection.</p>}
    <button className="button" disabled={pending || !configured}>{pending ? 'Signing in…' : 'Log in to your workspace'}<span aria-hidden="true">↗</span></button>
    <p className="fineprint">New business owner? <Link href="/signup">Create your own account</Link>. Password recovery and subscription checkout are still being built.</p>
  </form>;
}
