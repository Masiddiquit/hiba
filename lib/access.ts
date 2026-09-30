/** UI hint only: database RLS remains the authority, including at expiry boundaries. */
export function accessMode(role: string, until: string | null, now = Date.now()): 'active' | 'read-only' | 'blocked' {
  const expires = until ? Date.parse(until) : NaN;
  if (!Number.isFinite(expires)) return 'blocked';
  if (expires > now) return 'active';
  if (role === 'owner' && expires + 3 * 24 * 60 * 60 * 1000 > now) return 'read-only';
  return 'blocked';
}

export function validUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}
