import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicFooter, PublicHeader } from '@/components/brand';
import { MarketingClosing } from '@/components/marketing-content';
import '../marketing-content.css';
export const metadata: Metadata = { title: 'About us' };

export default function About() {
  return <div className="marketing-site"><PublicHeader /><main id="main">
    <section className="marketing-hero"><div className="hero-breadcrumb"><Link href="/">HIBA / HOME</Link><span>01 / OUR STORY</span></div><div className="editorial-hero-grid"><div><p className="eyebrow">A SMALL WORD. A MEANINGFUL IDEA.</p><h1>Good business<br />begins with<br /><em>gratitude.</em></h1><p className="hero-lead">Hiba takes its name from the Arabic word for a gift. A reminder that the smallest gestures can carry the most meaning.</p></div><div className="brand-sculpture" aria-hidden="true"><span>h</span><small>HIBA / THE ART OF APPRECIATION</small></div></div></section>
    <section className="marketing-section editorial-split"><div><p className="eyebrow">WHY WE’RE BUILDING HIBA</p><h2>For the store<br /><em>around the corner.</em></h2></div><div><p>A customer has choices. The store they return to is often the one where the experience feels familiar, personal, and worth repeating.</p><p>We’re building Hiba around that relationship. Not to replace the human side of your business, but to give your team a clearer way to recognize it.</p><p>Our first focus is independent wireless retail, where the rhythm of bill payments creates an opportunity to say something simple: thank you for choosing us again.</p></div></section>
    <section className="manifesto-band" aria-label="Our belief"><p>Loyalty should feel less like a transaction.<br /><em>And more like being remembered.</em></p><span aria-hidden="true">✳</span></section>
    <section className="marketing-section"><div className="marketing-section-heading"><div><p className="eyebrow">THE PRINCIPLES BEHIND THE PRODUCT</p><h2>Thoughtful by design.<br /><em>Practical by nature.</em></h2></div><p>Three ideas we return to whenever we make a product decision.</p></div><div className="principle-grid">
      <article><span>01 / PEOPLE FIRST</span><h3>A customer, not a counter.</h3><p>Rewards should recognize an ongoing relationship. For wireless stores, that means keeping a household’s lines together in one clear reward journey.</p></article>
      <article><span>02 / CLARITY MATTERS</span><h3>Everyone knows the next step.</h3><p>The owner sets direction. The manager supports the store. The cashier delivers the moment. We’re designing responsibilities that are easy to understand.</p></article>
      <article><span>03 / REAL LIFE INCLUDED</span><h3>Leave room for the unexpected.</h3><p>Gifts run out. Customers return later. Teams change. The experience should handle those everyday realities without losing the promise made to the customer.</p></article>
    </div></section>
    <section className="marketing-section roadmap-section"><div className="marketing-section-heading"><div><p className="eyebrow">A FOCUSED START. A BROADER VISION.</p><h2>One thoughtful step<br /><em>at a time.</em></h2></div><p>This is our direction, not a release schedule. Features will be tested before they’re offered as ready for your business.</p></div><div className="roadmap-list">
      <article><span className="roadmap-tag">CURRENT FOCUS</span><h3>Wireless rewards.</h3><p>Customer accounts, bill-period qualification, gift cycles, and clear owner, manager, and cashier responsibilities.</p></article>
      <article><span className="roadmap-tag">BEFORE PUBLIC LAUNCH</span><h3>Make the essentials reliable.</h3><p>Finish the reward workflows, verify permissions and exception handling, and test business onboarding and subscriptions.</p></article>
      <article><span className="roadmap-tag">LONGER-TERM EXPLORATION</span><h3>More ways to say thanks.</h3><p>Different reward models for neighborhood retailers, food businesses, and service providers. Ordering comes later, too.</p></article>
    </div><p className="section-disclaimer">Hiba is in development. Account registration and initial business setup are available in the preview; paid activation is not open. Future phases have no announced launch dates.</p></section>
    <MarketingClosing />
  </main><PublicFooter /></div>;
}
