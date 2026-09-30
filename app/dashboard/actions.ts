'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { validateCustomer } from '@/customer-validation';
import { validUuid } from '@/lib/access';
import type { FormState } from '@/lib/form-state';

export async function createCustomer(_previous: FormState, form: FormData): Promise<FormState> {
  const businessId = String(form.get('businessId') ?? '');
  const storeId = String(form.get('storeId') ?? '');
  if (!validUuid(businessId) || !validUuid(storeId)) return { error: 'Choose a business and store you can access.' };
  let input;
  try {
    input = validateCustomer({ name: String(form.get('name') ?? ''), primaryPhone: String(form.get('primaryPhone') ?? ''), lineCount: Number(form.get('lineCount')) });
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Check the customer details.' };
  }
  try {
    const client = await createClient();
    const { data, error: authError } = await client.auth.getUser();
    if (authError || !data.user) return { error: 'Your session has ended. Please log in again.' };
    // RLS validates business, assignment, entitlement and actor. Do not use an admin key.
    const { error } = await client.from('customers').insert({ ...input, business_id: businessId, store_id: storeId });
    if (error?.code === '23505') return { error: 'This phone number already belongs to a customer in this business. Ask your manager if it belongs to another store.' };
    if (error?.code === '42501') return { error: 'You cannot add customers to this store. Your access or subscription may have changed.' };
    if (error) return { error: 'The customer could not be saved. Please check your access and try again.' };
  } catch {
    return { error: 'The connection was interrupted. Search for the phone number before retrying to avoid a duplicate.' };
  }
  revalidatePath('/dashboard');
  return { success: 'Customer saved. Your staff account and store were recorded automatically.' };
}
