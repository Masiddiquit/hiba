'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { validUuid } from '@/lib/access';
import type { FormState } from '@/lib/form-state';
export async function acceptInvitation(_previous: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get('invitationId') ?? '');
  if (!validUuid(id)) return { error: 'Choose a valid invitation.' };
  let businessId: string;
  try {
    const client = await createClient();
    const { data: auth, error: authError } = await client.auth.getUser();
    if (authError || !auth.user) return { error: 'Please log in with the invited email first.' };
    const { data, error } = await client.rpc('accept_team_invitation', { invitation_id: id });
    if (error) return { error: 'This invitation cannot be accepted. It may have expired, been revoked, or belong to another email. Existing team access cannot be overwritten by an invitation. Ask your owner or manager to check.' };
    businessId = data;
  } catch { return { error: 'Connection interrupted. Check your workspace before trying again.' }; }
  revalidatePath('/dashboard', 'layout');
  redirect(`/dashboard?business=${encodeURIComponent(businessId)}`);
}
