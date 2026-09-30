'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { supabaseConfig } from '@/lib/supabase/config';
import type { FormState } from '@/lib/form-state';

export async function login(_previous: FormState, form: FormData): Promise<FormState> {
  if (!supabaseConfig()) return { error: 'Login is not configured yet. Please contact your administrator.' };
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || email.length > 254 || !email.includes('@') || !password || password.length > 1024) {
    return { error: 'Enter your email address and password.' };
  }
  try {
    const client = await createClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: 'Unable to sign in. Check your details and email confirmation, or try again later.' };
  } catch {
    return { error: 'The sign-in service could not be reached. Please try again.' };
  }
  revalidatePath('/', 'layout');
  redirect('/dashboard/overview');
}

export async function logout() {
  const client = await createClient();
  const { error } = await client.auth.signOut({ scope: 'local' });
  if (error) throw new Error('Sign out failed. Please try again.');
  revalidatePath('/', 'layout');
  redirect('/login');
}
