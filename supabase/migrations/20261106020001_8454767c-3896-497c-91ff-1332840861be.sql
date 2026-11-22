-- Security fix: helpers callable only by signed-in users; trigger fn by nobody
revoke execute on function public.has_event_role(uuid, public.member_role[]) from public, anon;
revoke execute on function public.is_event_member(uuid) from public, anon;
revoke execute on function public.is_event_manager(uuid) from public, anon;
revoke execute on function public.is_org_member(uuid) from public, anon;
revoke execute on function public.is_group_lead(uuid) from public, anon;
revoke execute on function public.is_group_member(uuid) from public, anon;
revoke execute on function public.shares_event_with(uuid) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.has_event_role(uuid, public.member_role[]) to authenticated;
grant execute on function public.is_event_member(uuid) to authenticated;
grant execute on function public.is_event_manager(uuid) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_group_lead(uuid) to authenticated;
grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.shares_event_with(uuid) to authenticated;

create type public.assignment_status  as enum ('assigned','dropped','replaced','completed','no_show');
create type public.replacement_status as enum ('open','held','confirmed','cancelled','expired');
create type public.offer_status       as enum ('sent','accepted','declined','held','confirmed','withdrawn');
create type public.check_type         as enum ('in','out');
create type public.check_method       as enum ('qr','code','manual');
create type public.task_priority      as enum ('low','medium','high','urgent');
create type public.task_status        as enum ('todo','in_progress','done','blocked');

create table public.shifts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  role_name text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity int not null default 1 check (capacity > 0),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
grant select, insert, update, delete on public.shifts to authenticated;
grant all on public.shifts to service_role;
alter table public.shifts enable row level security;

create table public.shift_assignments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  shift_id uuid not null references public.shifts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.assignment_status not null default 'assigned',
  late boolean not null default false,
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  assigned_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shift_id, user_id)
);
grant select, insert, update, delete on public.shift_assignments to authenticated;
grant all on public.shift_assignments to service_role;
alter table public.shift_assignments enable row level security;

create table public.check_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  assignment_id uuid not null references public.shift_assignments(id) on delete cascade,
  type public.check_type not null,
  method public.check_method not null,
  venue_code_id uuid references public.venue_codes(id) on delete set null,
  recorded_by uuid references public.profiles(id),
  at timestamptz not null default now(),
  unique (assignment_id, type)
);
grant select on public.check_events to authenticated;
grant all on public.check_events to service_role;
alter table public.check_events enable row level security;

create table public.replacement_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  shift_assignment_id uuid not null references public.shift_assignments(id) on delete cascade,
  reason text,
  status public.replacement_status not null default 'open',
  held_offer_id uuid,
  confirmed_by uuid references public.profiles(id),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.replacement_requests to authenticated;
grant all on public.replacement_requests to service_role;
alter table public.replacement_requests enable row level security;

create table public.replacement_offers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  request_id uuid not null references public.replacement_requests(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.offer_status not null default 'sent',
  sent_by uuid references public.profiles(id),
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (request_id, user_id)
);
grant select, insert, update on public.replacement_offers to authenticated;
grant all on public.replacement_offers to service_role;
alter table public.replacement_offers enable row level security;

alter table public.replacement_requests add constraint replacement_requests_held_offer_fk
  foreign key (held_offer_id) references public.replacement_offers(id) on delete set null;

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  venue_id uuid references public.venues(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  shift_id uuid references public.shifts(id) on delete set null,
  title text not null,
  instructions text,
  priority public.task_priority not null default 'medium',
  due_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.tasks to authenticated;
grant all on public.tasks to service_role;
alter table public.tasks enable row level security;

create table public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.task_status not null default 'todo',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (task_id, user_id)
);
grant select, insert, update, delete on public.task_assignments to authenticated;
grant all on public.task_assignments to service_role;
alter table public.task_assignments enable row level security;

create index on public.shifts(venue_id, starts_at);
create index on public.shifts(group_id);
create index on public.shift_assignments(user_id);
create index on public.replacement_offers(user_id);
create index on public.tasks(group_id);
create index on public.task_assignments(user_id);

create trigger shifts_updated_at before update on public.shifts for each row execute function public.set_updated_at();
create trigger shift_assignments_updated_at before update on public.shift_assignments for each row execute function public.set_updated_at();
create trigger replacement_requests_updated_at before update on public.replacement_requests for each row execute function public.set_updated_at();
create trigger tasks_updated_at before update on public.tasks for each row execute function public.set_updated_at();
create trigger task_assignments_updated_at before update on public.task_assignments for each row execute function public.set_updated_at();

-- Helpers for lead scope
create or replace function public.leads_shift(_shift_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shifts s where s.id = _shift_id and s.group_id is not null and public.is_group_lead(s.group_id));
$$;
create or replace function public.leads_task(_task_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tasks t where t.id = _task_id and t.group_id is not null and public.is_group_lead(t.group_id));
$$;
create or replace function public.owns_assignment(_assignment_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shift_assignments where id = _assignment_id and user_id = auth.uid());
$$;
create or replace function public.has_offer_for(_request_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.replacement_offers where request_id = _request_id and user_id = auth.uid());
$$;
create or replace function public.can_manage_request(_request_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.replacement_requests r join public.shift_assignments a on a.id = r.shift_assignment_id
    where r.id = _request_id and (public.is_event_manager(r.event_id) or public.leads_shift(a.shift_id)));
$$;
revoke execute on function public.leads_shift(uuid) from public, anon;
revoke execute on function public.leads_task(uuid) from public, anon;
revoke execute on function public.owns_assignment(uuid) from public, anon;
revoke execute on function public.has_offer_for(uuid) from public, anon;
revoke execute on function public.can_manage_request(uuid) from public, anon;
grant execute on function public.leads_shift(uuid) to authenticated;
grant execute on function public.leads_task(uuid) to authenticated;
grant execute on function public.owns_assignment(uuid) to authenticated;
grant execute on function public.has_offer_for(uuid) to authenticated;
grant execute on function public.can_manage_request(uuid) to authenticated;

-- Shifts
create policy "members read shifts" on public.shifts for select to authenticated using (public.is_event_member(event_id));
create policy "managers or group lead write shifts" on public.shifts for all to authenticated
  using (public.is_event_manager(event_id) or (group_id is not null and public.is_group_lead(group_id)))
  with check (public.is_event_manager(event_id) or (group_id is not null and public.is_group_lead(group_id)));

create policy "read own or managed shift assignments" on public.shift_assignments for select to authenticated
  using (user_id = auth.uid() or public.is_event_manager(event_id) or public.leads_shift(shift_id));
create policy "managers or lead write shift assignments" on public.shift_assignments for all to authenticated
  using (public.is_event_manager(event_id) or public.leads_shift(shift_id))
  with check (public.is_event_manager(event_id) or public.leads_shift(shift_id));

create policy "read own or managed check events" on public.check_events for select to authenticated
  using (public.owns_assignment(assignment_id) or public.is_event_manager(event_id));

-- Replacements
create policy "read related replacement requests" on public.replacement_requests for select to authenticated
  using (public.owns_assignment(shift_assignment_id) or public.has_offer_for(id) or public.can_manage_request(id));
create policy "volunteer drops own shift" on public.replacement_requests for insert to authenticated
  with check (public.owns_assignment(shift_assignment_id) and status = 'open');
create policy "managers or lead update requests" on public.replacement_requests for update to authenticated
  using (public.can_manage_request(id)) with check (public.can_manage_request(id));

create policy "read own or managed offers" on public.replacement_offers for select to authenticated
  using (user_id = auth.uid() or public.can_manage_request(request_id));
create policy "managers or lead send offers" on public.replacement_offers for insert to authenticated
  with check (public.can_manage_request(request_id) and sent_by = auth.uid());
create policy "respond to own offer" on public.replacement_offers for update to authenticated
  using (user_id = auth.uid() or public.can_manage_request(request_id))
  with check (user_id = auth.uid() or public.can_manage_request(request_id));

-- Tasks
create policy "members read tasks" on public.tasks for select to authenticated using (public.is_event_member(event_id));
create policy "managers or group lead write tasks" on public.tasks for all to authenticated
  using (public.is_event_manager(event_id) or (group_id is not null and public.is_group_lead(group_id)))
  with check (public.is_event_manager(event_id) or (group_id is not null and public.is_group_lead(group_id)));

create policy "read own or managed task assignments" on public.task_assignments for select to authenticated
  using (user_id = auth.uid() or public.is_event_manager(event_id) or public.leads_task(task_id));
create policy "update own task assignment" on public.task_assignments for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "managers or lead write task assignments" on public.task_assignments for all to authenticated
  using (public.is_event_manager(event_id) or public.leads_task(task_id))
  with check (public.is_event_manager(event_id) or public.leads_task(task_id));;
