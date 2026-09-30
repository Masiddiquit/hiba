import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signupInput, businessSetupInput, configuredAppOrigin } from './lib/onboarding-validation.ts';
import { STORE_PRICING, ANNUAL_SAVINGS } from './lib/pricing.ts';
function form(values: Record<string, string>) { const result = new FormData(); for (const [key, value] of Object.entries(values)) result.set(key, value); return result; }
test('signup normalizes email, preserves password, ignores authorization fields', () => {
  assert.deepEqual(signupInput(form({ email: ' Owner@Example.com ', password: ' a long passphrase ', confirm_password: ' a long passphrase ', role: 'owner', user_id: 'spoof' })), { email: 'owner@example.com', password: ' a long passphrase ' });
});
test('signup rejects invalid email, short passwords and mismatches', () => {
  for (const values of [{ email: 'no', password: 'long passphrase', confirm_password: 'long passphrase' }, { email: 'o@example.com', password: 'short', confirm_password: 'short' }, { email: 'o@example.com', password: 'long passphrase', confirm_password: 'different' }]) assert.throws(() => signupInput(form(values)));
});
test('business setup accepts only names, never identity or entitlement', () => {
  assert.deepEqual(businessSetupInput(form({ owner_name: ' Owner ', business_name: ' Shop ', store_name: ' Downtown ', access_until: '2099', user_id: 'spoof' })), { owner_name: 'Owner', business_name: 'Shop', store_name: 'Downtown' });
});
test('business names reject blank, excessive length and control characters', () => {
  for (const name of ['', '   ', 'x'.repeat(121), 'x\u0000y']) assert.throws(() => businessSetupInput(form({ owner_name: name, business_name: 'Shop', store_name: 'Store' })));
});
test('callback origin is explicit and HTTPS in production; local default only in development', () => {
  assert.equal(configuredAppOrigin(undefined, false), null);
  assert.equal(configuredAppOrigin(undefined, true), 'http://localhost:3000');
  assert.equal(configuredAppOrigin('https://example.com/', false), 'https://example.com');
  for (const origin of ['http://example.com', 'https://user:pass@example.com', 'https://example.com/path', 'https://example.com?next=bad', 'https://example.com/#bad', 'javascript:alert(1)']) assert.equal(configuredAppOrigin(origin, false), null);
});
test('approved per-store pricing and annual savings are consistent', () => {
  assert.deepEqual(STORE_PRICING, { currency: 'USD', monthly: 40, annual: 400 });
  assert.equal(ANNUAL_SAVINGS, 80);
});
