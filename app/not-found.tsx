import Link from 'next/link';
import { PublicHeader } from '@/components/brand';
export default function NotFound() {
  return <><PublicHeader /><main id="main" className="page-width editorial"><p className="eyebrow">404 · A small detour</p><h1>This page isn’t here.</h1><p>Let’s take you back to something familiar.</p><Link href="/" className="button">Back to Hiba ↗</Link></main></>;
}
