-- Owners may prepare store metadata before payment; operational access is unchanged.
create function hiba_private.can_prepare_stores(target_business uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select hiba_private.confirmed_email() is not null and exists(
    select 1 from public.business_memberships m join public.businesses b on b.id=m.business_id
    where b.id=target_business and b.archived_at is null and m.user_id=(select auth.uid()) and m.active and m.role='owner');
$$;
revoke all on function hiba_private.can_prepare_stores(uuid) from public,anon,authenticated;
grant execute on function hiba_private.can_prepare_stores(uuid) to authenticated;
drop policy stores_read on public.stores;
create policy stores_read on public.stores for select to authenticated using (
  hiba_private.can_prepare_stores(business_id) or hiba_private.can_access_store(business_id,id,false));

-- Administrative grants only. No client can create, extend or read this private table.
create table hiba_private.business_development_access (
  business_id uuid primary key references public.businesses(id) on delete restrict,
  owner_id uuid not null references auth.users(id) on delete restrict,
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null check(expires_at>granted_at),
  reason text not null
);
create index business_development_owner_idx on hiba_private.business_development_access(owner_id);
alter table hiba_private.business_development_access enable row level security;
revoke all on hiba_private.business_development_access from public,anon,authenticated;

create function hiba_private.inherit_development_access()
returns trigger language plpgsql security definer set search_path='' as $$
declare deadline timestamptz;
begin
  if new.access_until is not null or new.archived_at is not null then return new; end if;
  select least(g.expires_at,b.access_until) into deadline
    from hiba_private.business_development_access g join public.businesses b on b.id=g.business_id
    where g.business_id=new.business_id and g.owner_id=(select auth.uid())
      and g.expires_at>now() and b.access_until>now() and hiba_private.can_prepare_stores(b.id);
  if deadline is not null then
    update public.stores set access_until=deadline where id=new.id;
    insert into public.development_access_grants(business_id,store_id,expires_at,reason)
      values(new.business_id,new.id,deadline,'Inherited approved business development access; fixed expiry, no billing');
  end if;
  return new;
end;
$$;
revoke all on function hiba_private.inherit_development_access() from public,anon,authenticated;
create trigger stores_inherit_development_access after insert on public.stores
  for each row execute function hiba_private.inherit_development_access();

create function hiba_private.prepare_store(target_business uuid,store_name text,target_store uuid default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare clean_name text:=btrim(store_name); affected uuid;
begin
  perform 1 from public.businesses where id=target_business for update;
  if not found or not hiba_private.can_prepare_stores(target_business) then
    raise exception 'Verified owner required' using errcode='42501'; end if;
  if clean_name is null or char_length(clean_name) not between 1 and 120 or clean_name ~ '[[:cntrl:]]' then
    raise exception 'Name must contain 1 to 120 characters' using errcode='22023'; end if;
  if exists(select 1 from public.stores where business_id=target_business and lower(name)=lower(clean_name)
    and (target_store is null or id<>target_store)) then
    raise exception 'Store name already exists' using errcode='23505'; end if;
  if target_store is null then
    insert into public.stores(business_id,name) values(target_business,clean_name) returning id into affected;
  else
    update public.stores set name=clean_name where id=target_store and business_id=target_business and archived_at is null returning id into affected;
    if not found then raise exception 'Store unavailable' using errcode='42501'; end if;
  end if;
  insert into public.workspace_events(business_id,actor_id,action,target_id,details)
    values(target_business,(select auth.uid()),case when target_store is null then 'store.create' else 'store.rename' end,
      affected,jsonb_build_object('name',clean_name,'source','onboarding'));
  return affected;
end;
$$;
create function public.prepare_store(target_business uuid,store_name text,target_store uuid default null)
returns uuid language sql security invoker set search_path='' as $$
  select hiba_private.prepare_store(target_business,store_name,target_store);
$$;
revoke all on function hiba_private.prepare_store(uuid,text,uuid),public.prepare_store(uuid,text,uuid) from public,anon,authenticated;
grant execute on function hiba_private.prepare_store(uuid,text,uuid),public.prepare_store(uuid,text,uuid) to authenticated;
