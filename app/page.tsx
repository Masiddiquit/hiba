import Link from 'next/link';
import { PublicFooter, PublicHeader } from '@/components/brand';
import { GiftStory } from '@/components/gift-story';
import { HeroBanner } from '@/components/hero-banner';
import { HomeDetails } from '@/components/marketing-content';
import './home-motion.css';
import './marketing-content.css';

export default function Home() {
  return <div className="cinematic-home"><PublicHeader /><main id="main">
    <HeroBanner>
      <div className="intro-composition">
        <div className="intro-copy"><h1>Good things.<br /><em>Worth returning for.</em></h1><p className="intro-description">Turn everyday bill payments into thoughtful rewards.<br className="desktop-break" /> Built for the stores that make people feel known.</p><a href="#gift-story" className="hero-explore">Discover the experience <span aria-hidden="true">↗</span></a></div>
        <div className="intro-object" aria-hidden="true"><div className="object-halo" /><div className="banner-orbit orbit-first" /><div className="banner-orbit orbit-second" /><div className="intro-cards"><div className="member-card card-back"><span>THE ART OF APPRECIATION</span><i /></div><div className="member-card card-front"><div className="member-card-top"><span>hiba.</span><small>A LITTLE GRATITUDE</small></div><div className="foil-emblem"><i /><i /><i /><i /></div><div className="member-card-bottom"><span>Small gestures.<br />Lasting connections.</span><span>↗</span></div></div></div><span className="object-caption">THE HIBA FEELING / A VISUAL CONCEPT</span></div>
      </div>
      <div className="intro-bottom"><span className="intro-footnote">INDEPENDENT STORES. EXCEPTIONAL CONNECTIONS.</span><a href="#gift-story" className="round-link"><span>Scroll to unwrap</span><span className="round-arrow" aria-hidden="true">↓</span></a></div>
    </HeroBanner>
    <GiftStory />
    <section className="belief-section"><p className="eyebrow">LESS TRANSACTION. MORE CONNECTION.</p><h2>They remember<br />how you <em>make them feel.</em></h2><div className="belief-bottom"><span className="belief-flower" aria-hidden="true">✳</span><p>Hiba is being built for independent wireless stores. To turn the familiar rhythm of bill payments into something more personal: a little anticipation, a thoughtful gift, a genuine reason to come back.</p></div></section>
    <section id="how-it-works" className="cinema-workflow"><div className="workflow-heading"><p className="eyebrow">THOUGHTFUL ON THE OUTSIDE. SIMPLE BEHIND THE COUNTER.</p><h2>A beautiful gesture.<br /><em>A clear process.</em></h2><p>The wireless rewards experience we’re building.</p></div><div className="workflow-cards">
      <article><div className="workflow-art account-art" aria-hidden="true"><span>01</span><div className="mini-account"><i /><div><b>One household</b><small>All their lines, together</small></div><strong>↗</strong></div></div><p className="eyebrow">RECOGNIZE</p><h3>A familiar face.<br />One customer account.</h3><p>Keep the household together across multiple lines, with one shared reward journey.</p></article>
      <article><div className="workflow-art payment-art" aria-hidden="true"><span>02</span><div className="payment-orbit"><b>✓</b></div><small>Payment confirmed</small></div><p className="eyebrow">CONFIRM</p><h3>Your usual checkout.<br />A thoughtful next step.</h3><p>Process payment in your existing POS. Your cashier then confirms it in Hiba.</p></article>
      <article><div className="workflow-art appreciation-art" aria-hidden="true"><span>03</span><div className="mini-reward">✳<small>A LITTLE THANK YOU</small></div></div><p className="eyebrow">APPRECIATE</p><h3>A gift in their hands.<br />A reason to return.</h3><p>Hand over the qualifying reward. If it has to wait, keep it ready for their return.</p></article>
    </div></section>
    <HomeDetails />
    <section className="cinema-outro"><p className="eyebrow">HIBA — A GIFT, FREELY GIVEN</p><h2>Make ordinary<br /><em>feel extraordinary.</em></h2><div className="button-row"><Link href="/signup" className="button">Create your account ↗</Link><Link href="/login" className="text-link">Enter your workspace ↗</Link></div><p className="outro-note">Development preview. Set up your account; paid activation is not open yet.</p><span className="outro-word" aria-hidden="true">hiba.</span></section>
  </main><PublicFooter /></div>;
}
