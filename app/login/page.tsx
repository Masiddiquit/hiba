import type { Metadata } from 'next';
import { PublicFooter, PublicHeader } from '@/components/brand';
import { LoginForm } from '@/components/login-form';
import { supabaseConfig } from '@/lib/supabase/config';
export const metadata: Metadata = { title: 'Log in' };

export default function Login() {
  return <><PublicHeader /><main id="main" className="login-layout page-width"><section className="login-intro"><p className="eyebrow">Your everyday workspace</p><h1>Welcome<br /><em>back.</em></h1><p className="lead">Good relationships start with familiar faces. Let’s get back to yours.</p><div className="login-art" aria-hidden="true">✳</div></section><section className="form-card"><p className="eyebrow">Owner · Manager · Cashier</p><h2>A little closer<br />to your customers.</h2><p className="muted">Sign in to your store workspace.</p><LoginForm configured={!!supabaseConfig()} /></section></main><PublicFooter /></>;
}
