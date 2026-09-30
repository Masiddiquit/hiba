import Link from 'next/link';

export function Brand() {
  return <Link href="/" className="brand" aria-label="Hiba home"><span className="brand-mark" aria-hidden="true">h</span>hiba<span className="brand-dot">.</span></Link>;
}

export function PublicHeader() {
  return <header className="site-header"><Brand /><nav aria-label="Main navigation"><Link href="/about">About us</Link><Link href="/contact">Contact</Link><Link href="/login">Log in</Link><Link className="button small" href="/signup">Sign up <span aria-hidden="true">↗</span></Link></nav></header>;
}

export function PublicFooter() {
  return <footer className="site-footer"><Brand /><p>A little gratitude. A reason to return.</p><span className="muted">Development preview · Paid activation not open</span></footer>;
}
