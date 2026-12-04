create table public.points_rules (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  reason_code text not null,
  points int not null,
  description text,
  created_at timestamptz not null default now(),
  unique (org_id, reason_code)
);
grant select on public.points_rules to authenticated;
grant all on public.points_rules to service_role;
alter table public.points_rules enable row level security;

create table public.point_ledger (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta int not null,
  reason_code text not null,
  note text,
  source_id uuid,
  awarded_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (reason_code <> 'manual_adjustment' or (note is not null and length(trim(note)) > 0))
);
create unique index point_ledger_no_double_award on public.point_ledger(user_id, reason_code, source_id)
  where source_id is not null and reason_code <> 'manual_adjustment';
create index on public.point_ledger(user_id, event_id);
grant select, insert on public.point_ledger to authenticated;
grant all on public.point_ledger to service_role;
alter table public.point_ledger enable row level security;

create type public.push_platform as enum ('ios','android','web');
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  token text unique not null,
  platform public.push_platform not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
grant select, insert, update, delete on public.push_tokens to authenticated;
grant all on public.push_tokens to service_role;
alter table public.push_tokens enable row level security;

create table public.audit_log (
  id bigint generated always as identity primary key,
  org_id uuid references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  table_name text not null,
  row_id uuid,
  action text not null,
  before jsonb,
  after jsonb,
  at timestamptz not null default now()
);
create index on public.audit_log(event_id, at desc);
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;

-- Points awarding
create or replace function private.award_points(_org uuid, _event uuid, _user uuid, _reason text, _source uuid)
returns void language plpgsql security definer set search_path = public, private as $$
declare _pts int;
begin
  select points into _pts from public.points_rules where org_id = _org and reason_code = _reason;
  if coalesce(_pts, 0) <= 0 then return; end if;
  insert into public.point_ledger (org_id, event_id, user_id, delta, reason_code, source_id)
  values (_org, _event, _user, _pts, _reason, _source) on conflict do nothing;
end $$;

create or replace function private.points_shift() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.status = 'completed' and old.status is distinct from 'completed' then
    perform private.award_points(new.org_id, new.event_id, new.user_id, 'shift_completed', new.id);
  end if; return new;
end $$;
create trigger shift_assignments_points after update of status on public.shift_assignments
  for each row execute function private.points_shift();

create or replace function private.task_completed_at() returns trigger language plpgsql set search_path = public as $$
begin
  if new.status = 'done' and old.status is distinct from 'done' then new.completed_at := coalesce(new.completed_at, now()); end if;
  return new;
end $$;
create trigger task_assignments_completed_at before update of status on public.task_assignments
  for each row execute function private.task_completed_at();

create or replace function private.points_task() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.status = 'done' and old.status is distinct from 'done' then
    perform private.award_points(new.org_id, new.event_id, new.user_id, 'task_completed', new.id);
  end if; return new;
end $$;
create trigger task_assignments_points after update of status on public.task_assignments
  for each row execute function private.points_task();

create or replace function private.points_replacement() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    perform private.award_points(new.org_id, new.event_id, new.user_id, 'replacement_accepted', new.id);
  end if; return new;
end $$;
create trigger replacement_offers_points after update of status on public.replacement_offers
  for each row execute function private.points_replacement();

create or replace function private.points_incident() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.confirmed_valid is true and old.confirmed_valid is distinct from true then
    perform private.award_points(new.org_id, new.event_id, new.reporter_id, 'incident_confirmed', new.id);
  end if; return new;
end $$;
create trigger incidents_points after update of confirmed_valid on public.incidents
  for each row execute function private.points_incident();

-- Audit log
create or replace function private.write_audit_log() returns trigger language plpgsql security definer set search_path = public, private as $$
declare _row jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into public.audit_log (org_id, event_id, actor_id, table_name, row_id, action, before, after)
  values ((_row->>'org_id')::uuid, (_row->>'event_id')::uuid, auth.uid(), tg_table_name, (_row->>'id')::uuid, tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger shifts_audit after insert or update or delete on public.shifts for each row execute function private.write_audit_log();
create trigger shift_assignments_audit after insert or update or delete on public.shift_assignments for each row execute function private.write_audit_log();
create trigger tasks_audit after insert or update or delete on public.tasks for each row execute function private.write_audit_log();
create trigger task_assignments_audit after insert or update or delete on public.task_assignments for each row execute function private.write_audit_log();
create trigger incidents_audit after insert or update or delete on public.incidents for each row execute function private.write_audit_log();
create trigger point_ledger_audit after insert or update or delete on public.point_ledger for each row execute function private.write_audit_log();

-- Views
create view public.points_balances with (security_invoker = true) as
  select user_id, event_id, org_id, sum(delta)::int as balance from public.point_ledger group by user_id, event_id, org_id;
create view public.task_progress with (security_invoker = true) as
  select t.event_id, t.venue_id, t.group_id,
    count(ta.id) as total_assignments,
    count(ta.id) filter (where ta.status = 'done') as done_assignments,
    round(100.0 * count(ta.id) filter (where ta.status = 'done') / nullif(count(ta.id), 0), 1) as pct_complete
  from public.tasks t left join public.task_assignments ta on ta.task_id = t.id
  group by t.event_id, t.venue_id, t.group_id;
grant select on public.points_balances, public.task_progress to authenticated, service_role;

-- Policies
create policy "members read point rules" on public.points_rules for select to authenticated using (private.is_org_member(org_id));
create policy "read own or managed points" on public.point_ledger for select to authenticated
  using (user_id = auth.uid() or private.is_event_manager(event_id));
create policy "managers add manual adjustments" on public.point_ledger for insert to authenticated
  with check (private.is_event_manager(event_id) and awarded_by = auth.uid() and reason_code = 'manual_adjustment');
create policy "manage own push tokens" on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "managers read audit log" on public.audit_log for select to authenticated
  using (event_id is not null and private.is_event_manager(event_id));

alter publication supabase_realtime add table public.shift_assignments, public.check_events,
  public.task_assignments, public.replacement_requests, public.replacement_offers;

-- Seed LA28 point values
insert into public.points_rules (org_id, reason_code, points, description)
select o.id, r.code, r.pts, r.descr from public.organizations o,
  (values ('shift_completed', 50, 'Completed a shift'),
          ('task_completed', 10, 'Completed a task'),
          ('replacement_accepted', 30, 'Covered a shift for someone'),
          ('incident_confirmed', 20, 'Reported a confirmed incident')) as r(code, pts, descr)
where o.slug = 'la28'
on conflict (org_id, reason_code) do nothing;;
