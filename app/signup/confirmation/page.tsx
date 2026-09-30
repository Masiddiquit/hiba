import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/brand';
export const metadata = { title: 'Email confirmation' };
export default function Confirmation() {
  return <><PublicHeader /><main id="main" className="page-width editorial"><p className="eyebrow">Email confirmation</p><h1>Let’s finish<br /><em>signing you in.</em></h1><p className="lead">We couldn’t complete the sign-in from that link. It may have expired, already been used, or opened in a different browser.</p><p>If your email is now verified, log in with your password to continue setup. Otherwise return to registration and try again.</p><div className="button-row"><Link href="/login" className="button">Log in ↗</Link><Link href="/signup" className="text-link">Return to registration</Link></div></main><PublicFooter /></>;
}
