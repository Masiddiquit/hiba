'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { businessSetupInput } from '@/lib/onboarding-validation';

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
