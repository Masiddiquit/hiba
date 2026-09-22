/** Input validation only. Database RLS is the authorization boundary. */
export type CustomerInput = {
  name: string;
  primaryPhone: string;
  lineCount: number;
};

export function normalizePhone(value: string): string {
  // Require an explicit country code; never silently assume the customer's country.
  if (typeof value !== 'string' || !/^\+[0-9\s().-]+$/.test(value.trim())) {
    throw new Error('Enter a phone number with its country code, such as +1 212 555 0100.');
  }
  const phone = value.trim().replace(/[\s().-]/g, '');
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
    throw new Error('Enter a valid international phone number.');
  }
  return phone;
}

export function validateCustomer(input: CustomerInput) {
  if (typeof input.name !== 'string') throw new Error('Customer name is required.');
  const name = input.name.trim();
  if (!name || [...name].length > 120) throw new Error('Enter a name between 1 and 120 characters.');
  if (!Number.isSafeInteger(input.lineCount) || input.lineCount < 1 || input.lineCount > 2147483647) {
    throw new Error('Line count must be a positive whole number.');
  }
  return { name, primary_phone: normalizePhone(input.primaryPhone), line_count: input.lineCount };
}
