import test from 'node:test';
import assert from 'node:assert/strict';
import { accessMode, escapeLike, validUuid } from './lib/access.ts';

const expiry = '2026-09-24T12:00:00Z';
const time = Date.parse(expiry);
test('active entitlement works for each staff role until the exact boundary', () => {
  for (const role of ['owner', 'manager', 'cashier']) assert.equal(accessMode(role, expiry, time - 1), 'active');
  assert.equal(accessMode('cashier', expiry, time), 'blocked');
  assert.equal(accessMode('manager', expiry, time), 'blocked');
});
test('only owners have three days of read-only grace, never extended by rounding', () => {
  assert.equal(accessMode('owner', expiry, time), 'read-only');
  assert.equal(accessMode('owner', expiry, time + 259200000 - 1), 'read-only');
  assert.equal(accessMode('owner', expiry, time + 259200000), 'blocked');
});
test('absent and malformed entitlements fail closed', () => {
  assert.equal(accessMode('owner', null, time), 'blocked');
  assert.equal(accessMode('owner', 'invalid', time), 'blocked');
});
test('identifiers must be UUIDs', () => {
  assert.ok(validUuid('12345678-1234-1234-1234-123456789012'));
  assert.ok(!validUuid('12345678-1234-1234-1234-123456789012,other'));
});
test('name search escapes wildcard characters', () => {
  assert.equal(escapeLike('100%_\\'), '100\\%\\_\\\\');
  assert.equal(escapeLike('Amina'), 'Amina');
});
