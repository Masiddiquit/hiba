create or replace function hiba_private.customer_command(target_customer uuid, operation text, payload jsonb)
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
      if line_on is null or line_on>current_date then raise exception 'Use a qualifying new-line date no later than today' using errcode='22023'; end if;
      select * into cy from public.reward_cycles where customer_id=c.id order by started_at desc limit 1;
      if cy.id is not null and (cy.completed_at is null or line_on<(cy.qualifying_line_on+make_interval(months=>cy.cycle_length))::date or line_on<cy.completed_at::date) then raise exception 'Complete the existing cycle and wait for a qualifying new line after its term' using errcode='22023'; end if;
      insert into public.reward_cycles(business_id,store_id,customer_id,cycle_length,qualifying_line_on) values(c.business_id,c.store_id,c.id,pr.cycle_length,line_on) returning id into result;
    elsif operation='payment.confirm' then
      if payload->>'pos_confirmed' is distinct from 'true' then raise exception 'Confirm payment in POS first' using errcode='22023'; end if;
      start_on:=(payload->>'period_start')::date; end_on:=(payload->>'period_end')::date;
      if start_on is null or end_on is null or end_on-start_on not between 25 and 35 or start_on>current_date or end_on<=current_date then raise exception 'Enter the current monthly phone-bill period (25–35 days)' using errcode='22023'; end if;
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
  values(c.business_id,c.store_id,c.id,auth.uid(),operation,jsonb_build_object('reference',result,'gift',g.name,'reason',coalesce(reason,p.reversal_reason),'previous_revision',c.revision,'changes',case when operation='customer.update' then jsonb_build_object('before',jsonb_build_object('name',c.name,'primary_phone',c.primary_phone,'line_count',c.line_count),'after',jsonb_build_object('name',n,'primary_phone',payload->>'primary_phone','line_count',(payload->>'line_count')::integer)) else null end));
  return result;
end $$;
