export function signupInput(form: FormData) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const confirmation = String(form.get('confirm_password') ?? '');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (password.length < 12 || password.length > 128) throw new Error('Use a password between 12 and 128 characters.');
  if (password !== confirmation) throw new Error('The passwords do not match.');
  return { email, password };
}

export function businessSetupInput(form: FormData) {
  const name = (field: string, label: string) => {
    const value = String(form.get(field) ?? '').trim();
    if (!value || value.length > 120 || /[\u0000-\u001f\u007f]/.test(value)) throw new Error(`Enter ${label} using 1–120 characters.`);
    return value;
  };
  return { owner_name: name('owner_name', 'your name'), business_name: name('business_name', 'your business name'), store_name: name('store_name', 'your first store name') };
}

export function configuredAppOrigin(value: string | undefined, development: boolean) {
  if (!value) return development ? 'http://localhost:3000' : null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return null;
    if (url.protocol !== 'https:' && !(development && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) return null;
    return url.origin;
  } catch { return null; }
}
