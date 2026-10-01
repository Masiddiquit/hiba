'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { managementInput } from '@/lib/management-validation';
import type { FormState } from '@/lib/form-state';

export async function manageWorkspace(_previous: FormState, form: FormData): Promise<FormState> {
  let input;
  try { input = managementInput(form); }
  catch (error) { return { error: error instanceof Error ? error.message : 'Check the details.' }; }
  try {
    const client = await createClient();
    const { data, error: authError } = await client.auth.getUser();
    if (authError || !data.user) return { error: 'Please log in again.' };
    const { error } = await client.rpc('manage_workspace', input);
    if (error?.code === '42501') return { error: 'This action is not permitted. Check your role, assigned store and active access.' };
    if (error?.code === '23505') return { error: 'That store name, team member or pending invitation already exists. Review the list before retrying.' };
    if (error) return { error: 'The change could not be saved. Refresh and check the current details.' };
  } catch { return { error: 'Connection interrupted. Refresh and check the list before retrying.' }; }
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/join');
  revalidatePath('/onboarding');
  return { success: input.operation === 'invitation.create' ? 'Invitation saved for 7 days. No invitation email was sent: ask the person to register or log in with that exact email, then open /join.' : 'Change saved and recorded in the activity log.' };
}
