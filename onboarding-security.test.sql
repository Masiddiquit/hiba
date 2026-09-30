-- Synthetic identities only, one request, no email sent, all data rolled back.
begin;
create temporary table onboarding_test_result (status text, assertions integer);
do $$
declare
  owner_a uuid := gen_random_uuid(); owner_b uuid := gen_random_uuid(); unconfirmed uuid := gen_random_uuid();
  business_a uuid; assertions integer := 0;
begin
  insert into auth.users(id, email_confirmed_at) values (owner_a, now()), (owner_b, now()), (unconfirmed, null);
  perform set_config('request.jwt.claim.sub', owner_a::text, true);
  perform set_config('role', 'anon', true);
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name) values('Test owner','Test business','Test store');
    raise exception 'Anonymous provisioning allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', unconfirmed::text, true);
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name) values('Test owner','Test business','Test store');
    raise exception 'Unconfirmed provisioning allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  perform set_config('request.jwt.claim.sub', owner_a::text, true);
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name,user_id) values('Test owner','Test business','Test store',owner_b);
    raise exception 'Identity spoof allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name,business_id) values('Test owner','Test business','Test store',gen_random_uuid());
    raise exception 'Business ID injection allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name) values(' ', 'Test business','Test store');
    raise exception 'Blank name allowed';
  exception when check_violation then assertions := assertions + 1; end;
  insert into public.business_onboarding(owner_name,business_name,store_name) values(' Test owner ', ' Test business ',' Test store ') returning business_id into business_a;
  if not exists(select 1 from public.business_onboarding where business_id=business_a and owner_name='Test owner') then raise exception 'Receipt not readable or normalized'; end if;
  assertions := assertions + 1;
  if not exists(select 1 from public.business_memberships where business_id=business_a and user_id=owner_a and role='owner' and active) then raise exception 'Owner membership missing'; end if;
  assertions := assertions + 1;
  if exists(select 1 from public.businesses where id=business_a) then raise exception 'Unpaid workspace accessible'; end if;
  assertions := assertions + 1;
  begin
    insert into public.business_onboarding(owner_name,business_name,store_name) values('Test owner','Duplicate','Duplicate');
    raise exception 'Duplicate setup allowed';
  exception when unique_violation then assertions := assertions + 1; end;
  begin
    update public.businesses set access_until=now()+interval '1 year' where id=business_a;
    raise exception 'Self-granted entitlement';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    update public.business_onboarding set store_name='Changed';
    raise exception 'Receipt update allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    delete from public.business_onboarding;
    raise exception 'Receipt deletion allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  perform set_config('request.jwt.claim.sub', owner_b::text, true);
  if exists(select 1 from public.business_onboarding where business_id=business_a) then raise exception 'Cross-user receipt exposed'; end if;
  assertions := assertions + 1;
  perform set_config('role', 'postgres', true);
  if (select count(*) from public.business_memberships where user_id=owner_a) <> 1 then raise exception 'Retry left duplicate records'; end if;
  assertions := assertions + 1;
  if not exists(select 1 from public.businesses where id=business_a and access_until is null) then raise exception 'Setup created entitlement'; end if;
  assertions := assertions + 1;
  if (select count(*) from public.stores where business_id=business_a) <> 1 then raise exception 'Store provisioning failed'; end if;
  assertions := assertions + 1;
  if exists(select 1 from public.business_memberships where user_id=unconfirmed) then raise exception 'Failed setup left children'; end if;
  assertions := assertions + 1;
  insert into onboarding_test_result values('PASS', assertions);
end $$;
select * from onboarding_test_result;
rollback;
