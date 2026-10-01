'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { businessSetupInput } from '@/lib/onboarding-validation';
import { managementInput } from '@/lib/management-validation';
import type { FormState } from '@/lib/form-state';

export async function prepareStore(_state: FormState, form: FormData): Promise<FormState> {
  let input;
  try {
    input = managementInput(form);
    if (!['store.create', 'store.rename'].includes(input.operation)) return { error: 'Invalid store action.' };
  } catch (error) { return { error: error instanceof Error ? error.message : 'Check the store details.' }; }
  try {
    const client = await createClient();
    const { data, error: authError } = await client.auth.getUser();
    if (authError || !data.user) return { error: 'Please log in again.' };
    const { error } = await client.rpc('prepare_store', {
      target_business: input.target_business, store_name: String(input.payload.name),
      ...(input.operation === 'store.rename' ? { target_store: String(input.payload.id) } : {}),
    });
    if (error?.code === '23505') return { error: 'A store with that name already exists.' };
    if (error) return { error: 'Store could not be saved. Make sure you are the verified business owner.' };
  } catch { return { error: 'Connection interrupted. Refresh the list before retrying.' }; }
  revalidatePath('/onboarding');
  revalidatePath('/dashboard', 'layout');
  return { success: 'Store saved. No payment was taken.' };
}

export async function setupBusiness(_state: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect('/login');
  if (!data.user.email_confirmed_at) return { error: 'Confirm your email before creating a business.' };
  let input;
  try { input = businessSetupInput(form); }
  catch (error) { return { error: error instanceof Error ? error.message : 'Check your business details.' }; }
  // Database binds ownership to auth.uid(), serializes retries, and creates all records atomically.
  const result = await client.from('business_onboarding').insert(input);
  if (result.error && result.error.code !== '23505') return { error: 'Business setup could not be completed. Please try again.' };
  revalidatePath('/onboarding');
  redirect('/onboarding');
}
