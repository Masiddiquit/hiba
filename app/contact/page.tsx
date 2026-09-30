import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicFooter, PublicHeader } from '@/components/brand';
import { MarketingFaq } from '@/components/marketing-content';
import '../marketing-content.css';
export const metadata: Metadata = { title: 'Contact us' };

export default function Contact() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  const validEmail = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const topics = [
    { symbol: '↗', title: 'For your business.', copy: 'Exploring loyalty for a wireless store? Tell us how your team works and what you want customers to remember.', subject: 'Hiba business inquiry', action: 'Talk about your store' },
    { symbol: '◎', title: 'For a better experience.', copy: 'Already using the preview? Help us understand what happened, what you expected, and where we can make things clearer.', subject: 'Hiba preview feedback', action: 'Share preview feedback' },
    { symbol: '✧', title: 'For what comes next.', copy: 'A different industry, a thoughtful partnership, or an idea we should hear? There is room for a new perspective.', subject: 'Hiba idea or partnership', action: 'Bring us an idea' },
  ];
  return <div className="marketing-site"><PublicHeader /><main id="main">
    <section className="marketing-hero"><div className="hero-breadcrumb"><Link href="/">HIBA / HOME</Link><span>02 / LET’S TALK</span></div><p className="eyebrow">GOOD IDEAS BEGIN WITH A CONVERSATION</p><h1>Your store. Your story.<br /><em>We’re listening.</em></h1><div className="contact-hero-bottom"><p className="hero-lead">A question, a challenge from your counter, or a better way to make someone feel appreciated. Start here.</p><a href="#contact-options" className="contact-jump" aria-label="Explore contact options">↓</a></div></section>
    <section id="contact-options" className="marketing-section"><div className="marketing-section-heading"><div><p className="eyebrow">WHAT’S ON YOUR MIND?</p><h2>Make it a<br /><em>meaningful hello.</em></h2></div><p>{validEmail ? 'Choose a topic to open an email draft in your email app. Nothing is sent automatically.' : 'Our public inbox is being prepared. These are the conversations we’re looking forward to having.'}</p></div><div className="contact-route-grid">{topics.map(topic => <article className="contact-route" key={topic.title}><span aria-hidden="true">{topic.symbol}</span><h3>{topic.title}</h3><p>{topic.copy}</p><a href={validEmail ? `mailto:${email}?subject=${encodeURIComponent(topic.subject)}` : '#contact-channel'}>{topic.action} ↗</a></article>)}</div></section>
    <section id="contact-channel" className="marketing-section contact-channel"><div><span className="channel-status">{validEmail ? 'EMAIL THE HIBA TEAM' : 'PUBLIC CONTACT CHANNEL COMING SOON'}</span><h2>A real question.<br /><em>A direct conversation.</em></h2>{validEmail ? <><p className="channel-copy">Send your message to <a className="contact-email" href={`mailto:${email}`}>{email}</a>. Your email app will open so you can review and send it yourself.</p><a className="button" href={`mailto:${email}?subject=Hello%20Hiba`}>Write to Hiba ↗</a></> : <><p className="channel-copy">Our public contact details are not available yet. We’re not collecting messages or accepting new business enrollments through this preview.</p><p className="channel-copy">Already have preview access? Please contact the person who invited you.</p><Link className="text-link" href="/about">See what we’re building ↗</Link></>}</div><aside className="contact-checklist"><p className="eyebrow">HELP US UNDERSTAND YOUR WORLD</p><h3>A little context goes a long way.</h3><ol><li>Your business type and the number of stores you operate.</li><li>The reward experience you offer today, or the one you have in mind.</li><li>For a preview issue: the page, the steps you took, and what you expected to happen.</li></ol><p className="fineprint">Please don’t send passwords, verification codes, payment details, or customer records. If you share a screenshot, hide personal information first.</p></aside></section>
    <MarketingFaq id="contact-questions" title="Before you reach out." items={[
      { question: 'Can I sign up or book a demo now?', answer: 'You can create your own account and prepare your business setup using Sign up. Paid activation and demo booking are not open in this development preview. We have not announced a launch date.' },
      { question: 'Where should I report a problem with my preview account?', answer: 'Contact the person who gave you preview access. Include the page and steps that caused the problem, but never send passwords, verification codes, or private customer information.' },
      { question: 'Do you offer phone or live-chat support?', answer: 'Public phone and live-chat support are not configured yet. Only contact channels explicitly listed on this page should be treated as available.' },
      { question: 'Can I suggest a loyalty model for another industry?', answer: 'Yes, that is a conversation we want to have once our public contact channel is ready. Wireless rewards are the first focus, and other industries remain a later phase.' },
    ]} />
  </main><PublicFooter /></div>;
}
