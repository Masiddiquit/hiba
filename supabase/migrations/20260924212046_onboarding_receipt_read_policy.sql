-- A receipt is the user's immutable historical setup, not workspace access.
-- Avoid joining records created by the BEFORE INSERT trigger in RETURNING's
-- statement snapshot. Tenant data continues to use membership + entitlement RLS.
drop policy onboarding_read_self on public.business_onboarding;
create policy onboarding_read_self on public.business_onboarding for select to authenticated
  using (user_id = (select auth.uid()));
