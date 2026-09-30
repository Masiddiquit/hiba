import { STORE_PRICING, ANNUAL_SAVINGS } from '@/lib/pricing';
export function PricingOptions() {
  return <div className="pricing-options" aria-label="Planned subscription pricing in US dollars"><div><h3>Monthly</h3><p><strong>${STORE_PRICING.monthly}</strong> / store / month</p><span>Billed monthly</span></div><div><h3>Yearly</h3><p><strong>${STORE_PRICING.annual}</strong> / store / year</p><span>Save ${ANNUAL_SAVINGS} per store each year</span></div></div>;
}
