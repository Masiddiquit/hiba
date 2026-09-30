-- Stores and email-bound team invitations. No billing or automatic activation.
alter table public.stores add column access_until timestamptz;
update public.stores s set access_until=b.access_until from public.businesses b where b.id=s.business_id;
comment on column public.stores.access_until is 'Privileged per-store entitlement expiry; NULL means inactive draft. Never writable through management RPCs.';
alter table public.business_memberships add column display_name text not null default 'Team member';
update public.business_memberships m set display_name=o.owner_name from public.business_onboarding o where o.business_id=m.business_id and o.user_id=m.user_id;

create table public.team_invitations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  store_id uuid not null,
  business_name text not null, store_name text not null,
  email text not null check(email=lower(btrim(email)) and char_length(email) between 3 and 254),
  display_name text not null check(char_length(btrim(display_name)) between 1 and 120),
  role text not null check(role in ('manager','cashier')),
  invited_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '7 days'),
  revoked_at timestamptz, accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete restrict,
  foreign key(business_id,store_id) references public.stores(business_id,id) on delete restrict
);
create unique index team_invite_pending_idx on public.team_invitations(business_id,email) where accepted_at is null and revoked_at is null;
create index team_invite_email_idx on public.team_invitations(email,expires_at);
create index team_invite_store_idx on public.team_invitations(business_id,store_id);
create index team_invite_sender_idx on public.team_invitations(invited_by);
create index team_invite_recipient_idx on public.team_invitations(accepted_by);

create table public.workspace_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null, target_id uuid not null,
  details jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);
create index workspace_events_business_idx on public.workspace_events(business_id,occurred_at desc);
create index workspace_events_actor_idx on public.workspace_events(actor_id);

create table public.development_access_grants (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  store_id uuid not null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null,
  reason text not null,
  foreign key(business_id,store_id) references public.stores(business_id,id) on delete restrict
);
create index development_grants_store_idx on public.development_access_grants(business_id,store_id);
alter table public.team_invitations enable row level security;
alter table public.workspace_events enable row level security;
alter table public.development_access_grants enable row level security;
revoke all on public.team_invitations,public.workspace_events,public.development_access_grants from public,anon,authenticated;
grant select on public.team_invitations,public.workspace_events,public.development_access_grants to authenticated;

create function hiba_private.confirmed_email()
returns text language sql stable security definer set search_path='' as $$
  select lower(u.email) from auth.users u where u.id=(select auth.uid())
    and u.email_confirmed_at is not null and u.deleted_at is null
    and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now());
$$;
create or replace function hiba_private.can_access_store(target_business uuid,target_store uuid,write_access boolean)
returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and hiba_private.can_access_business(target_business,write_access)
    and exists(select 1 from public.stores s join public.business_memberships m on m.business_id=s.business_id
      where s.business_id=target_business and s.id=target_store and m.user_id=(select auth.uid()) and m.active
      and (s.archived_at is null or (not write_access and m.role='owner'))
      and (s.access_until>now() or (not write_access and m.role='owner' and s.access_until+interval '3 days'>now()))
      and (m.role='owner' or exists(select 1 from public.staff_store_access a where a.business_id=target_business and a.store_id=target_store and a.user_id=(select auth.uid()))));
$$;
create function hiba_private.is_business_owner(target_business uuid,write_access boolean)
returns boolean language sql stable security definer set search_path='' as $$
  select hiba_private.can_access_business(target_business,write_access) and exists(
    select 1 from public.business_memberships where business_id=target_business and user_id=(select auth.uid()) and role='owner' and active);
$$;
create function hiba_private.can_manage_store(target_business uuid,target_store uuid,write_access boolean)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.stores where business_id=target_business and id=target_store)
    and (hiba_private.is_business_owner(target_business,write_access) or
      (hiba_private.is_supervisor(target_business) and hiba_private.can_access_store(target_business,target_store,write_access)));
$$;
create function hiba_private.can_manage_member(target_business uuid,target_user uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select hiba_private.is_business_owner(target_business,false) or (
    exists(select 1 from public.business_memberships where business_id=target_business and user_id=target_user and role='cashier')
    and exists(select 1 from public.staff_store_access a where a.business_id=target_business and a.user_id=target_user)
    and not exists(select 1 from public.staff_store_access a where a.business_id=target_business and a.user_id=target_user
      and not hiba_private.can_manage_store(a.business_id,a.store_id,true)));
$$;
revoke all on function hiba_private.confirmed_email(),hiba_private.is_business_owner(uuid,boolean),hiba_private.can_manage_store(uuid,uuid,boolean),hiba_private.can_manage_member(uuid,uuid) from public,anon,authenticated;
grant execute on function hiba_private.confirmed_email(),hiba_private.is_business_owner(uuid,boolean),hiba_private.can_manage_store(uuid,uuid,boolean),hiba_private.can_manage_member(uuid,uuid) to authenticated;

-- Metadata for inactive stores is owner-visible; customer access still requires a store entitlement.
drop policy stores_read on public.stores;
create policy stores_read on public.stores for select to authenticated using (
  hiba_private.is_business_owner(business_id,false) or hiba_private.can_access_store(business_id,id,false));
drop policy memberships_self_read on public.business_memberships;
create policy memberships_read on public.business_memberships for select to authenticated using (
  user_id=(select auth.uid()) or hiba_private.can_manage_member(business_id,user_id));
drop policy assignments_self_read on public.staff_store_access;
create policy assignments_read on public.staff_store_access for select to authenticated using (
  (user_id=(select auth.uid()) and hiba_private.can_access_business(business_id,false)) or hiba_private.can_manage_member(business_id,user_id));
create policy invitations_read on public.team_invitations for select to authenticated using (
  hiba_private.is_business_owner(business_id,false) or
  (role='cashier' and hiba_private.can_manage_store(business_id,store_id,true)) or
  (email=(select hiba_private.confirmed_email()) and revoked_at is null and accepted_at is null and expires_at>now()));
create policy workspace_events_owner_read on public.workspace_events for select to authenticated using(hiba_private.is_business_owner(business_id,false));
create policy development_grants_owner_read on public.development_access_grants for select to authenticated using(hiba_private.is_business_owner(business_id,false));

-- The public entry point is INVOKER. Privileged implementation stays private;
-- every branch enforces the authenticated actor, business, role and current state.
create function hiba_private.manage_workspace(target_business uuid,operation text,payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  actor uuid := (select auth.uid()); actor_role text; target uuid; store_target uuid;
  clean_name text; clean_email text; desired_role text; affected uuid; target_role text;
  invitation public.team_invitations; before_active boolean; desired_active boolean;
begin
  if actor is null or hiba_private.confirmed_email() is null then raise exception 'Verified login required' using errcode='42501'; end if;
  -- All membership/invitation mutations share a business lock, preventing races
  -- between revocation, acceptance, reassignment and two owner edits.
  perform 1 from public.businesses where id=target_business for update;
  if not found then raise exception 'Workspace unavailable' using errcode='42501'; end if;
  select role into actor_role from public.business_memberships where business_id=target_business and user_id=actor and active;
  if actor_role is null or actor_role not in ('owner','manager') or not hiba_private.can_access_business(target_business,true) then
    raise exception 'Management access required' using errcode='42501'; end if;
  if payload is null or jsonb_typeof(payload)<>'object' then raise exception 'Invalid input' using errcode='22023'; end if;
  target := nullif(payload->>'id','')::uuid;
  store_target := nullif(payload->>'store_id','')::uuid;
  clean_name := btrim(payload->>'name');
  if operation in ('store.create','store.rename','invitation.create') and
    (clean_name is null or char_length(clean_name) not between 1 and 120 or clean_name ~ '[[:cntrl:]]') then
    raise exception 'Name must contain 1 to 120 characters' using errcode='22023'; end if;
  if operation='store.create' then
    if actor_role<>'owner' then raise exception 'Owner required' using errcode='42501'; end if;
    if exists(select 1 from public.stores where business_id=target_business and lower(name)=lower(clean_name)) then
      raise exception 'Store name already exists' using errcode='23505'; end if;
    insert into public.stores(business_id,name) values(target_business,clean_name) returning id into affected;
  elsif operation in ('store.rename','store.archive','store.restore') then
    if actor_role<>'owner' or not exists(select 1 from public.stores where id=target and business_id=target_business) then
      raise exception 'Owner and store required' using errcode='42501'; end if;
    if operation='store.rename' then
      if exists(select 1 from public.stores where business_id=target_business and id<>target and lower(name)=lower(clean_name)) then
        raise exception 'Store name already exists' using errcode='23505'; end if;
      update public.stores set name=clean_name where id=target;
    else
      update public.stores set archived_at=case when operation='store.archive' then now() else null end where id=target;
      if operation='store.archive' then update public.team_invitations set revoked_at=now() where store_id=target and accepted_at is null and revoked_at is null; end if;
    end if;
    affected:=target;
  elsif operation='invitation.create' then
    clean_email:=lower(btrim(payload->>'email')); desired_role:=payload->>'role';
    if clean_email is null or char_length(clean_email)>254 or clean_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
      or desired_role is null or desired_role not in ('manager','cashier') then raise exception 'Invalid invitation' using errcode='22023'; end if;
    if (actor_role='manager' and desired_role<>'cashier') or not hiba_private.can_manage_store(target_business,store_target,true)
      or not exists(select 1 from public.stores where id=store_target and archived_at is null and access_until>now()) then
      raise exception 'An active permitted store is required' using errcode='42501'; end if;
    if exists(select 1 from public.business_memberships m join auth.users u on u.id=m.user_id where m.business_id=target_business and lower(u.email)=clean_email) then
      raise exception 'Already a team member; manage existing access' using errcode='23505'; end if;
    update public.team_invitations set revoked_at=now() where business_id=target_business and email=clean_email and accepted_at is null and revoked_at is null and expires_at<=now();
    insert into public.team_invitations(business_id,store_id,business_name,store_name,email,display_name,role,invited_by)
      select target_business,store_target,b.name,s.name,clean_email,clean_name,desired_role,actor
      from public.businesses b join public.stores s on s.business_id=b.id where b.id=target_business and s.id=store_target returning id into affected;
  elsif operation='invitation.revoke' then
    select * into invitation from public.team_invitations where id=target and business_id=target_business;
    if not found or not hiba_private.can_manage_store(target_business,invitation.store_id,true) or (actor_role='manager' and invitation.role<>'cashier') then
      raise exception 'Invitation unavailable' using errcode='42501'; end if;
    if invitation.accepted_at is not null then raise exception 'Already accepted; suspend the team member instead' using errcode='22023'; end if;
    update public.team_invitations set revoked_at=coalesce(revoked_at,now()) where id=target; affected:=target;
  elsif operation='staff.status' then
    select role,active into target_role,before_active from public.business_memberships where business_id=target_business and user_id=target;
    if not found or target=actor or target_role='owner' or not hiba_private.can_manage_member(target_business,target) then
      raise exception 'You cannot change this team member' using errcode='42501'; end if;
    if (payload->>'active') is null or payload->>'active' not in ('true','false') then raise exception 'Invalid status' using errcode='22023'; end if;
    desired_active:=(payload->>'active')::boolean;
    update public.business_memberships set active=desired_active where business_id=target_business and user_id=target;
    -- Suspended inviters cannot leave invitations usable after being restored.
    if not desired_active then update public.team_invitations set revoked_at=now() where business_id=target_business and invited_by=target and revoked_at is null and accepted_at is null; end if;
    affected:=target;
  else raise exception 'Unknown management operation' using errcode='22023';
  end if;
  insert into public.workspace_events(business_id,actor_id,action,target_id,details)
    values(target_business,actor,operation,affected,
      case when operation='staff.status' then jsonb_build_object('was_active',before_active,'active',desired_active)
      when operation='invitation.create' then jsonb_build_object('role',desired_role,'store_id',store_target)
      when operation in ('store.create','store.rename') then jsonb_build_object('name',clean_name)
      else '{}'::jsonb end);
  return affected;
end;
$$;
create function public.manage_workspace(target_business uuid,operation text,payload jsonb)
returns uuid language sql security invoker set search_path='' as $$
  select hiba_private.manage_workspace(target_business,operation,payload);
$$;
revoke all on function hiba_private.manage_workspace(uuid,text,jsonb),public.manage_workspace(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function hiba_private.manage_workspace(uuid,text,jsonb),public.manage_workspace(uuid,text,jsonb) to authenticated;

create function hiba_private.accept_team_invitation(invitation_id uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); email_address text; invitation public.team_invitations; business_target uuid; sender_role text;
begin
  email_address:=hiba_private.confirmed_email();
  if actor is null or email_address is null then raise exception 'Verified login required' using errcode='42501'; end if;
  select business_id into business_target from public.team_invitations where id=invitation_id and email=email_address;
  if not found then raise exception 'Invitation unavailable' using errcode='42501'; end if;
  perform 1 from public.businesses where id=business_target for update;
  select * into invitation from public.team_invitations where id=invitation_id and email=email_address for update;
  if invitation.accepted_by=actor then return business_target; end if;
  if invitation.revoked_at is not null or invitation.accepted_at is not null or invitation.expires_at<=now() then
    raise exception 'Invitation expired or revoked' using errcode='42501'; end if;
  if not exists(select 1 from public.businesses where id=business_target and archived_at is null and access_until>now()) or
    not exists(select 1 from public.stores where id=invitation.store_id and business_id=business_target and archived_at is null and access_until>now()) then
    raise exception 'Store access is not active' using errcode='42501'; end if;
  select role into sender_role from public.business_memberships where business_id=business_target and user_id=invitation.invited_by and active;
  if not exists(select 1 from auth.users where id=invitation.invited_by and deleted_at is null and email_confirmed_at is not null and (banned_until is null or banned_until<=now())) then
    raise exception 'Inviter unavailable' using errcode='42501'; end if;
  if sender_role is null or not (sender_role='owner' or (sender_role='manager' and invitation.role='cashier' and
    exists(select 1 from public.staff_store_access where business_id=business_target and user_id=invitation.invited_by and store_id=invitation.store_id))) then
    raise exception 'Inviter no longer has permission' using errcode='42501'; end if;
  if exists(select 1 from public.business_memberships where business_id=business_target and user_id=actor) then
    raise exception 'Already a member; invitation cannot replace permissions' using errcode='23505'; end if;
  insert into public.business_memberships(business_id,user_id,role,display_name) values(business_target,actor,invitation.role,invitation.display_name);
  insert into public.staff_store_access(business_id,user_id,store_id) values(business_target,actor,invitation.store_id);
  update public.team_invitations set accepted_at=now(),accepted_by=actor where id=invitation_id;
  insert into public.workspace_events(business_id,actor_id,action,target_id,details) values(business_target,actor,'invitation.accept',invitation_id,jsonb_build_object('role',invitation.role,'store_id',invitation.store_id));
  return business_target;
end;
$$;
create function public.accept_team_invitation(invitation_id uuid)
returns uuid language sql security invoker set search_path='' as $$ select hiba_private.accept_team_invitation(invitation_id); $$;
revoke all on function hiba_private.accept_team_invitation(uuid),public.accept_team_invitation(uuid) from public,anon,authenticated;
grant execute on function hiba_private.accept_team_invitation(uuid),public.accept_team_invitation(uuid) to authenticated;
