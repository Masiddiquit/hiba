import { test } from 'node:test';
import assert from 'node:assert/strict';
import { managementInput } from './lib/management-validation.ts';
const id = '11111111-1111-4111-8111-111111111111';
function form(values: Record<string, string | undefined>) { const result = new FormData(); for (const [k, v] of Object.entries(values)) if (v !== undefined) result.set(k, v); return result; }
test('store creation trims names and discards client entitlement or identity claims', () => {
  assert.deepEqual(managementInput(form({ businessId: id, operation: 'store.create', name: ' North ', access_until: '2099', actor: id })), { target_business: id, operation: 'store.create', payload: { name: 'North' } });
});
test('invites accept only explicit roles and normalized email with a store UUID', () => {
  assert.deepEqual(managementInput(form({ businessId: id, operation: 'invitation.create', name: 'Staff', email: ' STAFF@EXAMPLE.COM ', role: 'cashier', store_id: id })).payload, { name: 'Staff', email: 'staff@example.com', role: 'cashier', store_id: id });
  assert.throws(() => managementInput(form({ businessId: id, operation: 'invitation.create', name: 'Staff', email: 'staff@example.com', role: 'owner', store_id: id })));
});
test('status changes require an explicit boolean and reject arbitrary commands', () => {
  assert.equal(managementInput(form({ businessId: id, operation: 'staff.status', id, active: 'false' })).payload.active, false);
  assert.throws(() => managementInput(form({ businessId: id, operation: 'staff.status', id, active: 'yes' })));
  assert.throws(() => managementInput(form({ businessId: id, operation: 'billing.activate' })));
});
test('management rejects invalid IDs, names, control characters, emails and missing fields', () => {
  for (const values of [{ businessId: 'invalid', operation: 'store.create', name: 'Store' }, { businessId: id, operation: 'store.create', name: ' ' }, { businessId: id, operation: 'store.rename', id, name: 'x'.repeat(121) }, { businessId: id, operation: 'store.create', name: 'bad\nname' }, { businessId: id, operation: 'invitation.revoke' }]) assert.throws(() => managementInput(form(values)));
});
