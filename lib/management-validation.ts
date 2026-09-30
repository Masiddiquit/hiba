export function managementInput(form: FormData) {
  const uuid = (key: string) => { const value = String(form.get(key) ?? ''); if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) throw new Error('Choose a valid business, store or team member.'); return value; };
  const name = () => { const value = String(form.get('name') ?? '').trim(); if (!value || value.length > 120 || /[\u0000-\u001f\u007f]/.test(value)) throw new Error('Enter a name using 1–120 characters.'); return value; };
  const business = uuid('businessId');
  const operation = String(form.get('operation') ?? '');
  let payload: Record<string, string | boolean>;
  switch (operation) {
    case 'store.create': payload = { name: name() }; break;
    case 'store.rename': payload = { id: uuid('id'), name: name() }; break;
    case 'store.archive': case 'store.restore': case 'invitation.revoke': payload = { id: uuid('id') }; break;
    case 'staff.status': {
      const active = form.get('active');
      if (active !== 'true' && active !== 'false') throw new Error('Choose a valid account status.');
      payload = { id: uuid('id'), active: active === 'true' }; break;
    }
    case 'invitation.create': {
      const email = String(form.get('email') ?? '').trim().toLowerCase();
      const role = String(form.get('role') ?? '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('Enter a valid staff email address.');
      if (!['manager', 'cashier'].includes(role)) throw new Error('Choose manager or cashier.');
      payload = { name: name(), email, role, store_id: uuid('store_id') }; break;
    }
    default: throw new Error('This management action is not available.');
  }
  return { target_business: business, operation, payload };
}
