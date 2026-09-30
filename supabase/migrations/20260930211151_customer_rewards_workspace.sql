-- Operational wireless workspace. Billing remains separate and disabled.
alter table public.customers add column revision integer not null default 1;
create table public.customer_events (
  id uuid primary key default gen_random_uuid(), business_id uuid not null, store_id uuid not null,
  customer_id uuid not null, actor_id uuid not null references auth.users(id), action text not null,
  details jsonb not null default '{}', occurred_at timestamptz not null default now(),
  foreign key(business_id,store_id) references public.stores(business_id,id),
  foreign key(business_id,customer_id) references public.customers(business_id,id)
);
create index customer_events_customer_time on public.customer_events(business_id,customer_id,occurred_at desc);
create index customer_events_store on public.customer_events(business_id,store_id);
create index customer_events_actor on public.customer_events(actor_id);
create table public.reward_gifts (
  id uuid primary key default gen_random_uuid(), business_id uuid not null, store_id uuid not null,
  name text not null check(char_length(btrim(name)) between 1 and 120), available boolean not null default true,
  created_at timestamptz not null default now(), unique(business_id,store_id,id),
  foreign key(business_id,store_id) references public.stores(business_id,id)
);
create table public.reward_programs (
  store_id uuid primary key, business_id uuid not null, cycle_length integer not null check(cycle_length between 1 and 24),
  primary_gift_id uuid not null, backup_gift_id uuid, updated_at timestamptz not null default now(),
  foreign key(business_id,store_id) references public.stores(business_id,id),
  foreign key(business_id,store_id,primary_gift_id) references public.reward_gifts(business_id,store_id,id),
  foreign key(business_id,store_id,backup_gift_id) references public.reward_gifts(business_id,store_id,id)
);
create index reward_program_primary on public.reward_programs(business_id,store_id,primary_gift_id);
create index reward_program_backup on public.reward_programs(business_id,store_id,backup_gift_id);
create table public.reward_cycles (
  id uuid primary key default gen_random_uuid(), business_id uuid not null, store_id uuid not null, customer_id uuid not null,
  cycle_length integer not null check(cycle_length between 1 and 24), handed_over integer not null default 0 check(handed_over>=0 and handed_over<=cycle_length),
  qualifying_line_on date not null, started_at timestamptz not null default now(), completed_at timestamptz,
  unique(business_id,customer_id,id),
  foreign key(business_id,customer_id) references public.customers(business_id,id),
  foreign key(business_id,store_id) references public.stores(business_id,id)
);
create unique index reward_cycle_one_open on public.reward_cycles(customer_id) where completed_at is null;
create index reward_cycles_store on public.reward_cycles(business_id,store_id);
create table public.reward_payments (
  id uuid primary key default gen_random_uuid(), business_id uuid not null, store_id uuid not null, customer_id uuid not null, cycle_id uuid not null,
  period_start date not null, period_end date not null, confirmed_at timestamptz not null default now(),
  confirmed_by uuid not null references auth.users(id), primary_gift_id uuid not null, backup_gift_id uuid,
  primary_gift_name text not null, backup_gift_name text, claimed_at timestamptz, claimed_by uuid references auth.users(id),
  claimed_gift_name text, reversal_requested_at timestamptz, reversal_reason text,
  check(period_end-period_start between 25 and 35), unique(customer_id,period_start),
  foreign key(business_id,customer_id,cycle_id) references public.reward_cycles(business_id,customer_id,id),
  foreign key(business_id,store_id) references public.stores(business_id,id),
  foreign key(business_id,store_id,primary_gift_id) references public.reward_gifts(business_id,store_id,id),
  foreign key(business_id,store_id,backup_gift_id) references public.reward_gifts(business_id,store_id,id)
);
create unique index reward_one_pending on public.reward_payments(customer_id) where claimed_at is null;
create index reward_payments_cycle on public.reward_payments(business_id,customer_id,cycle_id);
create index reward_payments_store on public.reward_payments(business_id,store_id,confirmed_at desc);
create index reward_payments_primary on public.reward_payments(business_id,store_id,primary_gift_id);
create index reward_payments_backup on public.reward_payments(business_id,store_id,backup_gift_id);
create index reward_payments_confirmer on public.reward_payments(confirmed_by);
create index reward_payments_claimer on public.reward_payments(claimed_by);

alter table public.customer_events enable row level security;
alter table public.reward_gifts enable row level security;
alter table public.reward_programs enable row level security;
alter table public.reward_cycles enable row level security;
alter table public.reward_payments enable row level security;
revoke all on public.customer_events,public.reward_gifts,public.reward_programs,public.reward_cycles,public.reward_payments from public,anon,authenticated;
grant select on public.customer_events,public.reward_gifts,public.reward_programs,public.reward_cycles,public.reward_payments to authenticated;
create policy customer_events_read on public.customer_events for select to authenticated using(hiba_private.can_access_store(business_id,store_id,false));
create policy reward_gifts_read on public.reward_gifts for select to authenticated using(hiba_private.can_access_store(business_id,store_id,false));
create policy reward_programs_read on public.reward_programs for select to authenticated using(hiba_private.can_access_store(business_id,store_id,false));
create policy reward_cycles_read on public.reward_cycles for select to authenticated using(hiba_private.can_access_store(business_id,store_id,false));
create policy reward_payments_read on public.reward_payments for select to authenticated using(hiba_private.can_access_store(business_id,store_id,false));

-- Controlled writes require live identity and scoped access; all writes are audited.
create function hiba_private.customer_command(target_customer uuid, operation text, payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare c public.customers; cy public.reward_cycles; p public.reward_payments; pr public.reward_programs;
  g public.reward_gifts; backup_name text; result uuid; start_on date; end_on date; line_on date; n text; reason text;
begin
  if auth.uid() is null or hiba_private.confirmed_email() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  -- One household lock serializes edits, cycle creation, duplicate payment and handover requests.
  select * into c from public.customers where id=target_customer for update;
  if not found or not hiba_private.can_access_store(c.business_id,c.store_id,true) then raise exception 'Access denied' using errcode='42501'; end if;
  result:=c.id;
  if operation='customer.update' then
    if (payload->>'revision')::integer is distinct from c.revision then raise exception 'This record changed. Refresh before editing.' using errcode='40001'; end if;
    n:=btrim(payload->>'name');
    if n is null or char_length(n) not between 1 and 120 or n ~ '[[:cntrl:]]' or (payload->>'line_count')::integer is null or (payload->>'line_count')::integer<1 then raise exception 'Invalid customer details' using errcode='22023'; end if;
    if payload->>'primary_phone' is null or not (payload->>'primary_phone' ~ '^\+[1-9][0-9]{7,14}$') then raise exception 'Invalid phone' using errcode='22023'; end if;
    if payload->>'primary_phone'<>c.primary_phone and not hiba_private.is_supervisor(c.business_id) then raise exception 'Manager required to change phone' using errcode='42501'; end if;
    update public.customers set name=n,primary_phone=payload->>'primary_phone',line_count=(payload->>'line_count')::integer,revision=revision+1 where id=c.id;
  elsif operation in ('customer.archive','customer.restore') then
    if not hiba_private.is_supervisor(c.business_id) then raise exception 'Manager required' using errcode='42501'; end if;
    update public.customers set archived_at=case when operation='customer.archive' then now() else null end,revision=revision+1 where id=c.id;
  else
    if c.archived_at is not null then raise exception 'Restore customer first' using errcode='22023'; end if;
    select * into pr from public.reward_programs where store_id=c.store_id;
    if operation='cycle.start' then
      if pr.store_id is null then raise exception 'Configure the store reward program first' using errcode='22023'; end if;
      line_on:=(payload->>'line_on')::date;
      if line_on is null or line_on>current_date or line_on<current_date-31 then raise exception 'Use a qualifying new-line date within the last 31 days' using errcode='22023'; end if;
      select * into cy from public.reward_cycles where customer_id=c.id order by started_at desc limit 1;
      if cy.id is not null and (cy.completed_at is null or line_on<(cy.qualifying_line_on+make_interval(months=>cy.cycle_length))::date or line_on<cy.completed_at::date) then raise exception 'Complete the existing cycle and wait for a qualifying new line after its term' using errcode='22023'; end if;
      insert into public.reward_cycles(business_id,store_id,customer_id,cycle_length,qualifying_line_on) values(c.business_id,c.store_id,c.id,pr.cycle_length,line_on) returning id into result;
    elsif operation='payment.confirm' then
      if payload->>'pos_confirmed' is distinct from 'true' then raise exception 'Confirm payment in POS first' using errcode='22023'; end if;
      start_on:=(payload->>'period_start')::date; end_on:=(payload->>'period_end')::date;
      if start_on is null or end_on is null or end_on-start_on not between 25 and 35 or start_on>current_date or end_on<current_date then raise exception 'Enter the current monthly phone-bill period (25–35 days)' using errcode='22023'; end if;
      -- A retry with exactly the same period returns its receipt, never another reward.
      select * into p from public.reward_payments where customer_id=c.id and period_start=start_on;
      if found then
        if p.period_end<>end_on then raise exception 'Period conflicts with existing receipt' using errcode='22023'; end if;
        return p.id;
      end if;
      if exists(select 1 from public.reward_payments where customer_id=c.id and (claimed_at is null or (period_start<end_on and period_end>start_on))) then raise exception 'A gift is waiting or this bill period overlaps an existing payment' using errcode='22023'; end if;
      select * into cy from public.reward_cycles where customer_id=c.id and completed_at is null;
      if cy.id is null or pr.store_id is null then raise exception 'Start a reward cycle first' using errcode='22023'; end if;
      select * into g from public.reward_gifts where id=pr.primary_gift_id;
      select name into backup_name from public.reward_gifts where id=pr.backup_gift_id;
      insert into public.reward_payments(business_id,store_id,customer_id,cycle_id,period_start,period_end,confirmed_by,primary_gift_id,backup_gift_id,primary_gift_name,backup_gift_name)
      values(c.business_id,c.store_id,c.id,cy.id,start_on,end_on,auth.uid(),g.id,pr.backup_gift_id,g.name,backup_name) returning id into result;
    elsif operation in ('gift.claim','reversal.request','reversal.approve') then
      select * into p from public.reward_payments where id=(payload->>'payment_id')::uuid and customer_id=c.id;
      if not found then raise exception 'Receipt not accessible' using errcode='42501'; end if;
      result:=p.id;
      select * into cy from public.reward_cycles where id=p.cycle_id;
      if operation='gift.claim' then
        if p.claimed_at is not null then return p.id; end if;
        if payload->>'handed_over' is distinct from 'true' then raise exception 'Confirm actual handover' using errcode='22023'; end if;
        select * into g from public.reward_gifts where id=(payload->>'gift_id')::uuid and business_id=c.business_id and store_id=c.store_id and available;
        if not found or not(g.id=p.primary_gift_id or coalesce(g.id=p.backup_gift_id,false)) then raise exception 'Choose an available approved gift' using errcode='22023'; end if;
        update public.reward_payments set claimed_at=now(),claimed_by=auth.uid(),claimed_gift_name=g.name,reversal_requested_at=null,reversal_reason=null where id=p.id;
        update public.reward_cycles set handed_over=handed_over+1,completed_at=case when handed_over+1=cycle_length then now() else null end where id=cy.id;
      else
        if p.claimed_at is null or now()>=p.claimed_at+interval '30 minutes' then raise exception 'Reversal window has closed (30 minutes from handover)' using errcode='22023'; end if;
        if operation='reversal.request' then
          reason:=btrim(payload->>'reason');
          if reason is null or char_length(reason) not between 3 and 300 then raise exception 'Explain the correction (3–300 characters)' using errcode='22023'; end if;
          update public.reward_payments set reversal_requested_at=now(),reversal_reason=reason where id=p.id;
        else
          if not hiba_private.is_supervisor(c.business_id) then raise exception 'Manager required' using errcode='42501'; end if;
          if p.reversal_requested_at is null then raise exception 'Request a reversal first' using errcode='22023'; end if;
          if exists(select 1 from public.reward_payments where customer_id=c.id and id<>p.id and (claimed_at is null or claimed_at>p.claimed_at)) or exists(select 1 from public.reward_cycles where customer_id=c.id and started_at>cy.started_at) then raise exception 'Later activity prevents reversal' using errcode='22023'; end if;
          update public.reward_payments set claimed_at=null,claimed_by=null,claimed_gift_name=null,reversal_requested_at=null,reversal_reason=null where id=p.id;
          update public.reward_cycles set handed_over=handed_over-1,completed_at=null where id=cy.id;
        end if;
      end if;
    else raise exception 'Unknown operation' using errcode='22023'; end if;
  end if;
  insert into public.customer_events(business_id,store_id,customer_id,actor_id,action,details)
  values(c.business_id,c.store_id,c.id,auth.uid(),operation,jsonb_build_object('reference',result,'gift',g.name,'reason',coalesce(reason,p.reversal_reason),'previous_revision',c.revision));
  return result;
end $$;
revoke all on function hiba_private.customer_command(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function hiba_private.customer_command(uuid,text,jsonb) to authenticated;
create function public.customer_command(target_customer uuid,operation text,payload jsonb)
returns uuid language sql security invoker set search_path='' as $$ select hiba_private.customer_command(target_customer,operation,payload); $$;
revoke all on function public.customer_command(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.customer_command(uuid,text,jsonb) to authenticated;

create function hiba_private.program_command(target_store uuid,operation text,payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare s public.stores; result uuid; n text;
begin
  if auth.uid() is null or hiba_private.confirmed_email() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  select * into s from public.stores where id=target_store for update;
  if not found or not hiba_private.can_access_store(s.business_id,s.id,true) or not hiba_private.is_supervisor(s.business_id) then raise exception 'Manager access required' using errcode='42501'; end if;
  if operation='gift.create' then
    n:=btrim(payload->>'name');
    if n is null or char_length(n) not between 1 and 120 or n ~ '[[:cntrl:]]' then raise exception 'Invalid gift name' using errcode='22023'; end if;
    insert into public.reward_gifts(business_id,store_id,name) values(s.business_id,s.id,n) returning id into result;
  elsif operation='gift.availability' then
    if payload->>'available' is null or payload->>'available' not in ('true','false') then raise exception 'Invalid availability' using errcode='22023'; end if;
    update public.reward_gifts set available=(payload->>'available')::boolean where id=(payload->>'gift_id')::uuid and store_id=s.id returning id into result;
    if result is null then raise exception 'Gift unavailable' using errcode='42501'; end if;
  elsif operation='program.save' then
    insert into public.reward_programs(business_id,store_id,cycle_length,primary_gift_id,backup_gift_id)
    values(s.business_id,s.id,(payload->>'cycle_length')::integer,(payload->>'primary_gift_id')::uuid,nullif(payload->>'backup_gift_id','')::uuid)
    on conflict(store_id) do update set cycle_length=excluded.cycle_length,primary_gift_id=excluded.primary_gift_id,backup_gift_id=excluded.backup_gift_id,updated_at=now();
    result:=s.id;
  else raise exception 'Unknown operation' using errcode='22023'; end if;
  insert into public.workspace_events(business_id,actor_id,action,target_id,details) values(s.business_id,auth.uid(),operation,result,jsonb_build_object('store_id',s.id));
  return result;
end $$;
revoke all on function hiba_private.program_command(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function hiba_private.program_command(uuid,text,jsonb) to authenticated;
create function public.program_command(target_store uuid,operation text,payload jsonb)
returns uuid language sql security invoker set search_path='' as $$select hiba_private.program_command(target_store,operation,payload);$$;
revoke all on function public.program_command(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.program_command(uuid,text,jsonb) to authenticated;
