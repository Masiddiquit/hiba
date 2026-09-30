'use client';
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main id="main" className="page-width editorial"><p className="eyebrow">Something interrupted the connection</p><h1>Let’s try that again.</h1><p>We couldn’t load this page. Your information has not been deleted.</p><button className="button" onClick={reset}>Try again</button><a className="text-link" href="/">Back to home</a></main>;
}
