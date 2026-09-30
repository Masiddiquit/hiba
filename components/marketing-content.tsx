import Link from 'next/link';

export const rewardQuestions = [
  { question: 'Is Hiba available for my store today?', answer: 'Hiba is in development, with independent wireless stores as the first focus. You can create an account and prepare your business setup in this preview. Subscription checkout and live reward operations are not open yet.' },
  { question: 'Do I need to replace my point-of-sale system?', answer: 'No POS replacement is planned. You process the bill payment in your existing system, then the cashier confirms it in Hiba. Hiba is not currently integrated with your POS and does not independently verify that payment.' },
  { question: 'Does every phone line earn a separate gift?', answer: 'The planned wireless program uses one reward journey per customer account. Overlapping lines do not create extra gifts. A qualifying new line after the current cycle ends can start a new cycle.' },
  { question: 'Can I choose the gifts and the cycle length?', answer: 'Yes, that is part of the planned experience. Owners and managers will set the gift cycle length, gifts, backup gifts, and approved replacements. Cashiers will choose replacements only from that approved selection.' },
  { question: 'What happens if a gift cannot be handed over?', answer: 'The reward should stay waiting for the customer to return. The planned cycle advances only when the cashier records the gift being handed over, with qualification limited to once per phone-bill period.' },
  { question: 'Will Hiba support businesses beyond wireless?', answer: 'That is the longer-term direction. Restaurants, neighborhood shops, and service businesses have different reward needs. Wireless rewards come first; other loyalty models and ordering are later phases, without a promised release date.' },
] as const;

export function MarketingFaq({ items = rewardQuestions, id = 'questions', title = 'A few good questions.' }: {
  items?: ReadonlyArray<{ question: string; answer: string }>;
  id?: string;
  title?: string;
}) {
  return <section id={id} className="marketing-section marketing-faq">
    <div><p className="eyebrow">A LITTLE CLARITY</p><h2>{title}</h2><p className="marketing-muted">Straight answers. No fine-print surprises.</p><Link className="text-link" href="/contact#contact-channel">Still have a question? ↗</Link></div>
    <div className="faq-list">{items.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div>
  </section>;
}

export function MarketingClosing() {
  return <section className="marketing-closing"><div><p className="eyebrow">THE NEXT CONVERSATION STARTS HERE</p><h2>Built around stores.<br /><em>Shaped by people.</em></h2></div><div><p>Explore what we’re building, or bring us a perspective from behind your counter.</p><Link href="/contact#contact-channel" className="button">Let’s talk about Hiba ↗</Link><span>Development preview · Enrollment not yet open</span></div></section>;
}

export function HomeDetails() {
  return <>
    <section className="marketing-section" id="store-experience">
      <div className="marketing-section-heading"><div><p className="eyebrow">DESIGNED AROUND YOUR COUNTER</p><h2>Your store.<br /><em>Your way of saying thanks.</em></h2></div><p>Thoughtful for the customer. Clear for the team. These are the details guiding the wireless rewards experience we’re building.</p></div>
      <div className="feature-mosaic">
        <article className="feature-main"><p className="eyebrow">01 / A JOURNEY, NOT A GUESSING GAME</p><h3>Make every<br />return feel intentional.</h3><p>A shared customer account, a defined gift cycle, and one qualifying reward per bill period.</p><div className="journey-visual" aria-label="Illustrative reward journey: payment, reward ready, gift handed over"><span>Payment<br /><b>Confirmed</b></span><i aria-hidden="true">→</i><span>Reward<br /><b>Ready</b></span><i aria-hidden="true">→</i><span>Gift<br /><b>Handed over</b></span></div><small>Planned workflow · Not a live customer record</small></article>
        <article><span className="feature-symbol" aria-hidden="true">↗</span><p className="eyebrow">02 / FLEXIBILITY WITH BOUNDARIES</p><h3>The right gift.<br />And a thoughtful backup.</h3><p>Owners and managers choose the gifts and approved alternatives. Cashiers stay within that selection.</p></article>
        <article><span className="feature-symbol" aria-hidden="true">◎</span><p className="eyebrow">03 / MADE FOR REAL LIFE</p><h3>Not today?<br />Ready when they return.</h3><p>An unavailable gift should remain waiting. The cycle moves forward when the customer actually receives it.</p></article>
      </div>
    </section>
    <section className="team-section marketing-section"><div className="marketing-section-heading"><div><p className="eyebrow">ONE TEAM. CLEAR RESPONSIBILITIES.</p><h2>Everyone has a role.<br /><em>Nothing gets lost between them.</em></h2></div><p>The planned permissions keep everyday service simple and sensitive decisions with the right people.</p></div><div className="role-grid">
      <article><span>01 / OWNER</span><h3>Set the direction.</h3><p>Oversee your business, manage team access, and shape the reward program.</p><ul><li>Business and store oversight</li><li>Manager and cashier access</li><li>Gift and cycle settings</li></ul></article>
      <article><span>02 / MANAGER</span><h3>Keep things moving.</h3><p>Prepare the store, support cashiers, and handle the exceptions that need a second look.</p><ul><li>Gift and backup selection</li><li>Cashier account management</li><li>Review eligible reversal requests</li></ul></article>
      <article><span>03 / CASHIER</span><h3>Make the moment.</h3><p>Recognize the customer, confirm the bill payment, and record the reward handover.</p><ul><li>Create customer accounts</li><li>Use approved replacements</li><li>Request manager assistance</li></ul></article>
    </div><p className="section-disclaimer">Product direction, not a claim that all listed workflows are available in this preview.</p></section>
    <MarketingFaq />
  </>;
}
