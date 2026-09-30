'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseConfig } from '@/lib/supabase/config';
import { appOrigin } from '@/lib/app-origin';
import { signupInput } from '@/lib/onboarding-validation';
import type { FormState } from '@/lib/form-state';

export async function signup(_previous: FormState, form: FormData): Promise<FormState> {
  const origin = appOrigin();
  if (!origin || !supabaseConfig()) return { error: 'Account registration is not configured for this environment yet.' };
  let input;
  try { input = signupInput(form); }
  catch (error) { return { error: error instanceof Error ? error.message : 'Check your account details.' }; }
  let signedIn = false;
  try {
    const client = await createClient();
    const current = await client.auth.getUser();
    if (current.data.user) return { error: 'You are already signed in. Continue to business setup or sign out first.' };
    const { data, error } = await client.auth.signUp({ ...input, options: { emailRedirectTo: `${origin}/auth/callback` } });
    if (error) return { error: 'Registration could not be completed. If you already have an account, log in. Otherwise try again later; email delivery may still need configuration.' };
    signedIn = !!data.session;
  } catch { return { error: 'The registration service could not be reached. Please try again.' }; }
  if (signedIn) { revalidatePath('/', 'layout'); redirect('/onboarding'); }
  return { success: 'If this address can be registered, a confirmation email has been requested. Open its link in this browser, then continue to business setup. Already registered? Log in instead.' };
}
