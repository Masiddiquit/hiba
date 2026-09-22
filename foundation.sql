-- Hiba foundation, milestone 1. Apply once to the empty Hiba database.
-- No subscriptions, Auth users, customer records, or free trials are created.
create schema if not exists hiba_private;
revoke all on schema hiba_private from public, anon, authenticated;
grant usage on schema hiba_private to authenticated;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  access_until timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
comment on column public.businesses.access_until is
  'Privileged entitlement expiry. NULL means no operational access; not an automatic trial. Billing ledger comes in a later migration.';

create table public.business_memberships (
  business_id uuid not null references public.businesses(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  role text not null check (role in ('owner', 'manager', 'cashier')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index memberships_user_idx on public.business_memberships(user_id, business_id);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.staff_store_access (
  business_id uuid not null,
  user_id uuid not null,
  store_id uuid not null,
  primary key (business_id, user_id, store_id),
  foreign key (business_id, user_id)
    references public.business_memberships(business_id, user_id) on delete restrict,
  foreign key (business_id, store_id)
    references public.stores(business_id, id) on delete restrict
);
create index staff_store_idx on public.staff_store_access(business_id, store_id);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  store_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  primary_phone text not null check (primary_phone ~ '^\+[1-9][0-9]{7,14}$'),
  line_count integer not null check (line_count > 0),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (business_id, primary_phone),
  unique (business_id, id),
  foreign key (business_id, store_id)
    references public.stores(business_id, id) on delete restrict
);
create index customers_store_idx on public.customers(business_id, store_id);
create index customers_created_by_idx on public.customers(created_by);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  store_id uuid not null,
  actor_id uuid not null references auth.users(id) on delete restrict,
  customer_id uuid not null,
  action text not null check (action = 'customer.created'),
  occurred_at timestamptz not null default now(),
  foreign key (business_id, store_id)
    references public.stores(business_id, id) on delete restrict,
  foreign key (business_id, customer_id)
    references public.customers(business_id, id) on delete restrict
);
create index audit_store_time_idx on public.audit_events(business_id, store_id, occurred_at desc);
create index audit_customer_idx on public.audit_events(business_id, customer_id);
create index audit_actor_idx on public.audit_events(actor_id);

-- These read-only private helpers intentionally bypass membership-table RLS,
-- avoiding recursion. Identity always comes from auth.uid(), never an input user ID.
create function hiba_private.can_access_business(target_business uuid, write_access boolean)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.business_memberships m
    join public.businesses b on b.id = m.business_id
    where m.business_id = target_business and m.user_id = (select auth.uid())
      and m.active and b.archived_at is null
      and (b.access_until > now() or
        (not write_access and m.role = 'owner' and b.access_until + interval '3 days' > now()))
  );
$$;

create function hiba_private.can_access_store(target_business uuid, target_store uuid, write_access boolean)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null
    and hiba_private.can_access_business(target_business, write_access)
    and exists (
      select 1 from public.stores s
      join public.business_memberships m on m.business_id = s.business_id
      where s.business_id = target_business and s.id = target_store
        and m.user_id = (select auth.uid()) and m.active
        and (not write_access or s.archived_at is null)
        and (m.role = 'owner' or exists (
          select 1 from public.staff_store_access a
          where a.business_id = target_business and a.store_id = target_store
            and a.user_id = (select auth.uid())
        ))
    );
$$;

create function hiba_private.is_supervisor(target_business uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.business_memberships m
    where m.business_id = target_business and m.user_id = (select auth.uid())
      and m.active and m.role in ('owner', 'manager')
  );
$$;

revoke all on function hiba_private.can_access_business(uuid, boolean) from public, anon, authenticated;
revoke all on function hiba_private.can_access_store(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function hiba_private.is_supervisor(uuid) from public, anon, authenticated;
grant execute on function hiba_private.can_access_business(uuid, boolean) to authenticated;
grant execute on function hiba_private.can_access_store(uuid, uuid, boolean) to authenticated;
grant execute on function hiba_private.is_supervisor(uuid) to authenticated;

-- Insert-only audit trail: the client cannot provide its actor, time or content.
create function hiba_private.audit_customer_created()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or new.created_by <> (select auth.uid()) then
    raise exception 'A customer must be created by an authenticated actor' using errcode = '42501';
  end if;
  insert into public.audit_events (business_id, store_id, actor_id, customer_id, action)
    values (new.business_id, new.store_id, (select auth.uid()), new.id, 'customer.created');
  return new;
end;
$$;
revoke all on function hiba_private.audit_customer_created() from public, anon, authenticated;
create trigger audit_customer_created after insert on public.customers
for each row execute function hiba_private.audit_customer_created();

alter table public.businesses enable row level security;
alter table public.business_memberships enable row level security;
alter table public.stores enable row level security;
alter table public.staff_store_access enable row level security;
alter table public.customers enable row level security;
alter table public.audit_events enable row level security;

revoke all on public.businesses, public.business_memberships, public.stores,
  public.staff_store_access, public.customers, public.audit_events from public, anon, authenticated;
grant select on public.businesses, public.business_memberships, public.stores,
  public.staff_store_access, public.customers, public.audit_events to authenticated;
grant insert (id, business_id, store_id, name, primary_phone, line_count)
  on public.customers to authenticated;

create policy businesses_read on public.businesses for select to authenticated
  using (hiba_private.can_access_business(id, false));
create policy memberships_self_read on public.business_memberships for select to authenticated
  using (user_id = (select auth.uid()));
create policy stores_read on public.stores for select to authenticated
  using (hiba_private.can_access_store(business_id, id, false));
create policy assignments_self_read on public.staff_store_access for select to authenticated
  using (user_id = (select auth.uid()) and hiba_private.can_access_business(business_id, false));
create policy customers_read on public.customers for select to authenticated
  using (hiba_private.can_access_store(business_id, store_id, false));
create policy customers_create on public.customers for insert to authenticated
  with check (created_by = (select auth.uid()) and archived_at is null
    and hiba_private.can_access_store(business_id, store_id, true));
create policy audit_supervisor_read on public.audit_events for select to authenticated
  using (hiba_private.can_access_store(business_id, store_id, false)
    and hiba_private.is_supervisor(business_id));

-- Membership, billing, edits and deletion have no client write permission.
-- Add narrowly authorized and audited operations in later milestones.
