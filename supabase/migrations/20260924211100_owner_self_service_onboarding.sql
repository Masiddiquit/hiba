-- Apply after foundation.sql. Signup creates no entitlement or trial.
create table public.business_onboarding (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete restrict,
  owner_name text not null check (char_length(btrim(owner_name)) between 1 and 120),
  business_name text not null check (char_length(btrim(business_name)) between 1 and 120),
  store_name text not null check (char_length(btrim(store_name)) between 1 and 120),
  business_id uuid not null unique references public.businesses(id) on delete restrict,
  store_id uuid not null,
  created_at timestamptz not null default now(),
  foreign key (business_id, store_id) references public.stores(business_id, id) on delete restrict
);
comment on table public.business_onboarding is 'Immutable self-service setup receipt. One initial business per account; never an entitlement.';
alter table public.business_onboarding enable row level security;
revoke all on public.business_onboarding from public, anon, authenticated;
grant select on public.business_onboarding to authenticated;
grant insert (owner_name, business_name, store_name) on public.business_onboarding to authenticated;

create function hiba_private.provision_owner_business()
returns trigger language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null or new.user_id is distinct from actor then
    raise exception 'Authenticated identity required' using errcode = '42501';
  end if;
  -- Verify authoritative Auth state, never user-editable metadata.
  perform 1 from auth.users where id = actor and email_confirmed_at is not null
    and deleted_at is null and coalesce(is_anonymous, false) = false
    and (banned_until is null or banned_until <= now()) for update;
  if not found then
    raise exception 'Confirmed email required' using errcode = '42501';
  end if;
  -- Serialize retries for this identity before provisioning child records.
  if exists (select 1 from public.business_onboarding where user_id = actor) then
    raise exception 'Setup already exists' using errcode = '23505';
  end if;
  new.owner_name := btrim(new.owner_name);
  new.business_name := btrim(new.business_name);
  new.store_name := btrim(new.store_name);
  if new.owner_name is null or char_length(new.owner_name) not between 1 and 120
    or new.business_name is null or char_length(new.business_name) not between 1 and 120
    or new.store_name is null or char_length(new.store_name) not between 1 and 120 then
    raise exception 'Invalid setup names' using errcode = '23514';
  end if;
  new.business_id := gen_random_uuid();
  new.store_id := gen_random_uuid();
  new.created_at := now();
  insert into public.businesses(id, name, access_until) values(new.business_id, new.business_name, null);
  insert into public.business_memberships(business_id, user_id, role) values(new.business_id, actor, 'owner');
  insert into public.stores(id, business_id, name) values(new.store_id, new.business_id, new.store_name);
  return new;
end;
$$;
revoke all on function hiba_private.provision_owner_business() from public, anon, authenticated;
create trigger provision_owner_business before insert on public.business_onboarding
for each row execute function hiba_private.provision_owner_business();
create policy onboarding_create_self on public.business_onboarding for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy onboarding_read_self on public.business_onboarding for select to authenticated
  using (user_id = (select auth.uid()) and exists (
    select 1 from public.business_memberships m where m.business_id = business_onboarding.business_id
      and m.user_id = (select auth.uid()) and m.role = 'owner' and m.active
  ));
-- No UPDATE/DELETE grants, no entitlement writes, and no callable privileged RPC.
