// Display-only approved prices. Stripe Price IDs and webhook verification must be
// configured server-side before checkout; these values never grant access.
export const STORE_PRICING = { currency: 'USD', monthly: 40, annual: 400 } as const;
export const ANNUAL_SAVINGS = STORE_PRICING.monthly * 12 - STORE_PRICING.annual;
