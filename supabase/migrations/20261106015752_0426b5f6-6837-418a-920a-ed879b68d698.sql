create extension if not exists pgcrypto;

create type public.member_role       as enum ('volunteer','lead','manager','admin','worker');
create type public.membership_status as enum ('requested','approved','rejected','removed');

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- organizations (existing table)
alter table public.organizations
  add column if not exists slug text unique,
  add column if not exists settings jsonb not null default '{}'::jsonb,
  add column if not exists updated_at timestamptz not null default now();
create trigger organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();
grant select, insert, update, delete on public.organizations to authenticated;
grant all on public.organizations to service_role;
alter table public.organizations enable row level security;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'America/Los_Angeles',
  join_code text unique not null default upper(substr(encode(gen_random_bytes(6),'hex'),1,6)),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
grant select, insert, update, delete on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  address text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.venues to authenticated;
grant all on public.venues to service_role;
alter table public.venues enable row level security;

create table public.venue_codes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  qr_value text unique not null default encode(gen_random_bytes(16),'hex'),
  short_code text unique not null check (short_code ~ '^[0-9]{6}$'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.venue_codes to authenticated;
grant all on public.venue_codes to service_role;
alter table public.venue_codes enable row level security;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  emergency_contact_name text,
  emergency_contact_phone text,
  age_confirmed_at timestamptz,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  venue_id uuid references public.venues(id) on delete set null,
  role public.member_role not null default 'volunteer',
  requested_role public.member_role,
  status public.membership_status not null default 'requested',
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);
grant select, insert, update, delete on public.memberships to authenticated;
grant all on public.memberships to service_role;
alter table public.memberships enable row level security;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  name text not null,
  lead_user_id uuid references public.profiles(id) on delete set null,
  invite_code text unique not null default upper(substr(encode(gen_random_bytes(6),'hex'),1,6)),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.groups to authenticated;
grant all on public.groups to service_role;
alter table public.groups enable row level security;

create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);
grant select, insert, update, delete on public.group_members to authenticated;
grant all on public.group_members to service_role;
alter table public.group_members enable row level security;

create index on public.events(org_id);
create index on public.venues(event_id);
create index on public.memberships(user_id);
create index on public.group_members(user_id);

create trigger events_updated_at before update on public.events for each row execute function public.set_updated_at();
create trigger venues_updated_at before update on public.venues for each row execute function public.set_updated_at();
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger memberships_updated_at before update on public.memberships for each row execute function public.set_updated_at();
create trigger groups_updated_at before update on public.groups for each row execute function public.set_updated_at();

-- Permission helpers
create or replace function public.has_event_role(_event_id uuid, _roles public.member_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships
    where event_id = _event_id and user_id = auth.uid() and status = 'approved' and role = any(_roles));
$$;
create or replace function public.is_event_member(_event_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships
    where event_id = _event_id and user_id = auth.uid() and status = 'approved');
$$;
create or replace function public.is_event_manager(_event_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_event_role(_event_id, array['manager','admin']::public.member_role[]);
$$;
create or replace function public.is_org_member(_org_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships
    where org_id = _org_id and user_id = auth.uid() and status = 'approved');
$$;
create or replace function public.is_group_lead(_group_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.groups g
    join public.memberships m on m.event_id = g.event_id and m.user_id = auth.uid()
      and m.status = 'approved' and m.role = 'lead'
    where g.id = _group_id and g.lead_user_id = auth.uid());
$$;
create or replace function public.is_group_member(_group_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = _group_id and user_id = auth.uid());
$$;
create or replace function public.shares_event_with(_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships a join public.memberships b on a.event_id = b.event_id
    where a.user_id = auth.uid() and b.user_id = _other and a.status = 'approved' and b.status = 'approved');
$$;

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Policies
create policy "members read org" on public.organizations for select to authenticated using (public.is_org_member(id));
create policy "members read event" on public.events for select to authenticated using (public.is_event_member(id));
create policy "managers update event" on public.events for update to authenticated
  using (public.is_event_manager(id)) with check (public.is_event_manager(id));
create policy "members read venues" on public.venues for select to authenticated using (public.is_event_member(event_id));
create policy "managers write venues" on public.venues for all to authenticated
  using (public.is_event_manager(event_id)) with check (public.is_event_manager(event_id));
create policy "managers manage venue codes" on public.venue_codes for all to authenticated
  using (public.is_event_manager(event_id)) with check (public.is_event_manager(event_id));

create policy "read own or same-event profiles" on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_event_with(id));
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "read own or event memberships" on public.memberships for select to authenticated
  using (user_id = auth.uid() or public.is_event_member(event_id));
create policy "request membership as volunteer" on public.memberships for insert to authenticated
  with check (user_id = auth.uid() and status = 'requested' and role = 'volunteer');
create policy "managers manage memberships" on public.memberships for update to authenticated
  using (public.is_event_manager(event_id)) with check (public.is_event_manager(event_id));
create policy "managers remove memberships" on public.memberships for delete to authenticated
  using (public.is_event_manager(event_id));

create policy "members read groups" on public.groups for select to authenticated using (public.is_event_member(event_id));
create policy "managers write groups" on public.groups for all to authenticated
  using (public.is_event_manager(event_id)) with check (public.is_event_manager(event_id));
create policy "members read group members" on public.group_members for select to authenticated using (public.is_event_member(event_id));
create policy "managers or leads write group members" on public.group_members for all to authenticated
  using (public.is_event_manager(event_id) or public.is_group_lead(group_id))
  with check (public.is_event_manager(event_id) or public.is_group_lead(group_id));

-- Seed LA28
insert into public.organizations (name, slug, description, settings)
values ('LA28', 'la28', 'LA28 Olympic and Paralympic Games volunteers',
  '{"rewards_enabled": true, "language": "en", "checkin_open_minutes": 30, "late_after_minutes": 15}'::jsonb)
on conflict (slug) do nothing;;
