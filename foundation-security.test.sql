-- Run as postgres in ONE request on a development database. Always rolls back.
begin;
create temporary table hiba_test_result (status text, assertions integer);
do $$
declare
  owner_a uuid := gen_random_uuid();
  cashier_a uuid := gen_random_uuid();
  owner_b uuid := gen_random_uuid();
  manager_a uuid := gen_random_uuid();
  unassigned uuid := gen_random_uuid();
  business_a uuid := gen_random_uuid();
  business_b uuid := gen_random_uuid();
  store_a uuid := gen_random_uuid();
  store_a2 uuid := gen_random_uuid();
  store_b uuid := gen_random_uuid();
  customer_a uuid := gen_random_uuid();
  assertions integer := 0;
begin
  insert into auth.users (id) values (owner_a), (cashier_a), (owner_b), (manager_a), (unassigned);
  insert into public.businesses (id, name, access_until) values
    (business_a, 'Synthetic test business A', now() + interval '1 day'),
    (business_b, 'Synthetic test business B', now() + interval '1 day');
  insert into public.business_memberships (business_id, user_id, role) values
    (business_a, owner_a, 'owner'), (business_a, cashier_a, 'cashier'),
    (business_b, owner_b, 'owner'), (business_a, manager_a, 'manager'),
    (business_a, unassigned, 'cashier');
  insert into public.stores (id, business_id, name) values
    (store_a, business_a, 'A1'), (store_a2, business_a, 'A2'), (store_b, business_b, 'B1');
  insert into public.staff_store_access (business_id, user_id, store_id) values
    (business_a, cashier_a, store_a), (business_a, manager_a, store_a);
  -- Operational stores now need a per-store entitlement as well as business access.
  update public.stores set access_until=now()+interval '1 day' where id in (store_a,store_a2,store_b);

  -- Unlike a postgres-only smoke test, all access checks below run as the API role.
  perform set_config('request.jwt.claim.sub', owner_a::text, true);
  perform set_config('role', 'authenticated', true);
  if (select count(*) from public.businesses) <> 1 then raise exception 'Owner tenant isolation failed'; end if;
  assertions := assertions + 1;
  if (select count(*) from public.stores) <> 2 then raise exception 'Owner store access failed'; end if;
  assertions := assertions + 1;

  perform set_config('request.jwt.claim.sub', cashier_a::text, true);
  if (select count(*) from public.stores) <> 1 then raise exception 'Cashier store isolation failed'; end if;
  assertions := assertions + 1;
  insert into public.customers (id, business_id, store_id, name, primary_phone, line_count)
    values (customer_a, business_a, store_a, 'Synthetic customer', '+12125550100', 3);
  if not exists (select 1 from public.customers where id = customer_a and created_by = cashier_a) then
    raise exception 'Customer actor attribution failed';
  end if;
  assertions := assertions + 1;
  if (select count(*) from public.audit_events) <> 0 then raise exception 'Cashier sees supervisor audit'; end if;
  assertions := assertions + 1;

  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_b, store_b, 'Denied', '+12125550101', 1);
    raise exception 'Cross-tenant insert allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a2, 'Denied', '+12125550101', 1);
    raise exception 'Unassigned store insert allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count, created_by)
      values (business_a, store_a, 'Denied', '+12125550101', 1, owner_a);
    raise exception 'Actor spoof allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    update public.business_memberships set role = 'owner' where user_id = cashier_a;
    raise exception 'Self-escalation allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    update public.businesses set access_until = now() + interval '100 years' where id = business_a;
    raise exception 'Self-granted subscription allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    delete from public.customers where id = customer_a;
    raise exception 'Customer deletion allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    update public.customers set business_id = business_b where id = customer_a;
    raise exception 'Customer reassignment allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, 'Duplicate', '+12125550100', 1);
    raise exception 'Duplicate primary phone allowed';
  exception when unique_violation then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, 'Invalid', '+12125550102', 0);
    raise exception 'Zero line count allowed';
  exception when check_violation then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, ' ', '+12125550102', 1);
    raise exception 'Blank name allowed';
  exception when check_violation then assertions := assertions + 1; end;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, 'Invalid', '2125550102', 1);
    raise exception 'Non-international phone allowed';
  exception when check_violation then assertions := assertions + 1; end;

  perform set_config('request.jwt.claim.sub', manager_a::text, true);
  if (select count(*) from public.stores) <> 1 then raise exception 'Manager store isolation failed'; end if;
  assertions := assertions + 1;
  if (select count(*) from public.audit_events where customer_id = customer_a and actor_id = cashier_a) <> 1 then
    raise exception 'Audit creation failed';
  end if;
  assertions := assertions + 1;
  begin
    delete from public.audit_events where customer_id = customer_a;
    raise exception 'Audit deletion allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;

  perform set_config('request.jwt.claim.sub', owner_b::text, true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Cross-tenant customer leak'; end if;
  assertions := assertions + 1;
  if (select count(*) from public.audit_events) <> 0 then raise exception 'Cross-tenant audit leak'; end if;
  assertions := assertions + 1;
  perform set_config('request.jwt.claim.sub', unassigned::text, true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Unassigned cashier customer leak'; end if;
  assertions := assertions + 1;

  perform set_config('role', 'postgres', true);
  update public.business_memberships set active = false where user_id = cashier_a;
  perform set_config('request.jwt.claim.sub', cashier_a::text, true);
  perform set_config('role', 'authenticated', true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Revoked member retains access'; end if;
  assertions := assertions + 1;
  perform set_config('role', 'postgres', true);
  update public.business_memberships set active = true where user_id = cashier_a;
  update public.businesses set access_until = now() - interval '1 day' where id = business_a;
  perform set_config('role', 'authenticated', true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Expired cashier retains access'; end if;
  assertions := assertions + 1;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, 'Denied', '+12125550103', 1);
    raise exception 'Expired cashier write allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;

  perform set_config('request.jwt.claim.sub', owner_a::text, true);
  if (select count(*) from public.customers) <> 1 then raise exception 'Owner grace read failed'; end if;
  assertions := assertions + 1;
  begin
    insert into public.customers (business_id, store_id, name, primary_phone, line_count)
      values (business_a, store_a, 'Denied', '+12125550103', 1);
    raise exception 'Owner grace write allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;
  perform set_config('role', 'postgres', true);
  update public.businesses set access_until = now() - interval '3 days' where id = business_a;
  perform set_config('role', 'authenticated', true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Grace boundary failed'; end if;
  assertions := assertions + 1;

  perform set_config('role', 'postgres', true);
  update public.businesses set access_until = null where id = business_a;
  perform set_config('role', 'authenticated', true);
  if (select count(*) from public.customers) <> 0 then raise exception 'Missing entitlement granted access'; end if;
  assertions := assertions + 1;
  perform set_config('role', 'anon', true);
  begin
    perform 1 from public.customers;
    raise exception 'Anonymous customer access allowed';
  exception when insufficient_privilege then assertions := assertions + 1; end;

  perform set_config('role', 'postgres', true);
  if (select count(*) from public.customers where id = customer_a) <> 1 then
    raise exception 'Expiry deleted data';
  end if;
  assertions := assertions + 1;
  insert into hiba_test_result values ('passed', assertions);
end;
$$;
select * from hiba_test_result;
rollback;
