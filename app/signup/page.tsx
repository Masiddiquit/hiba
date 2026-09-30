import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/brand';
import { SignupForm } from '@/components/signup-form';
import { supabaseConfig } from '@/lib/supabase/config';
import { appOrigin } from '@/lib/app-origin';
import './signup.css';
export const metadata = { title: 'Create your account' };
export const dynamic = 'force-dynamic';
export default function Signup() {
  return <><PublicHeader /><main id="main" className="login-layout page-width signup-layout"><section className="login-intro"><p className="eyebrow">Your business. Your account.</p><h1>Make yourself<br /><em>at home.</em></h1><p className="lead">Create your own Hiba login. No call and no manually issued password required.</p><ol className="signup-steps"><li><span>01</span><div><b>Create & verify your account</b><p>Choose your password and confirm your email.</p></div></li><li><span>02</span><div><b>Set up your business</b><p>Add your name, business, and first store.</p></div></li><li><span>03</span><div><b>Activate your subscription</b><p>Checkout is being built. A 60-day trial will require an approved coupon.</p></div></li></ol><Link href="/about" className="text-link">Learn about Hiba ↗</Link></section><section className="form-card"><p className="eyebrow">Owner registration · Development preview</p><h2>Your next chapter<br />starts here.</h2><SignupForm configured={!!supabaseConfig() && !!appOrigin()} /></section></main><PublicFooter /></>;
}
