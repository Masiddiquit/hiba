-- Pre-payment preparation must not override the three-day read-only expiry policy.
create or replace function hiba_private.can_prepare_stores(target_business uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select hiba_private.confirmed_email() is not null and exists(
    select 1 from public.business_memberships m join public.businesses b on b.id=m.business_id
    where b.id=target_business and b.archived_at is null and (b.access_until is null or b.access_until>now())
      and m.user_id=(select auth.uid()) and m.active and m.role='owner');
$$;
drop policy stores_read on public.stores;
create policy stores_read on public.stores for select to authenticated using (
  hiba_private.can_prepare_stores(business_id) or hiba_private.is_business_owner(business_id,false)
  or hiba_private.can_access_store(business_id,id,false));
