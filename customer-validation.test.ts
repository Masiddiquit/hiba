import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validateCustomer } from './customer-validation.ts';

test('normalizes formatting without changing the international number', () => {
  assert.equal(normalizePhone('+1 (212) 555-0100'), '+12125550100');
  assert.equal(normalizePhone('+44 20 7946 0958'), '+442079460958');
});
test('rejects missing country codes, extensions, letters and invalid lengths', () => {
  for (const phone of ['2125550100', '+0123456789', '+1', '+1234567890123456', '+12125550100 ext 2', '+1HELLO', '++12125550100']) {
    assert.throws(() => normalizePhone(phone));
  }
});
test('requires a name and positive integer line count', () => {
  for (const lineCount of [0, -1, 1.5, NaN, Infinity, 2147483648]) {
    assert.throws(() => validateCustomer({ name: 'Test Customer', primaryPhone: '+12125550100', lineCount }));
  }
  for (const name of ['', '   ', 'a'.repeat(121)]) {
    assert.throws(() => validateCustomer({ name, primaryPhone: '+12125550100', lineCount: 1 }));
  }
});
test('returns only customer input fields; actor and timestamps belong to the database', () => {
  assert.deepEqual(validateCustomer({ name: '  Test Customer  ', primaryPhone: '+1 212 555 0100', lineCount: 3 }), {
    name: 'Test Customer', primary_phone: '+12125550100', line_count: 3,
  });
});
