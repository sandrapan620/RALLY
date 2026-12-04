create type public.incident_severity as enum ('low','medium','high','critical');
create type public.incident_status   as enum ('submitted','under_review','in_progress','resolved','dismissed');
create type public.escalation_target as enum ('none','manager','emergency_response');

create sequence public.incident_number_seq;
grant usage, select on sequence public.incident_number_seq to authenticated, service_role;

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  incident_number text unique not null default ('INC-' || lpad(nextval('public.incident_number_seq')::text, 6, '0')),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id),
  type text not null,
  reported_severity public.incident_severity not null,
  confirmed_severity public.incident_severity,
  status public.incident_status not null default 'submitted',
  description text,
  location_text text,
  latitude double precision,
  longitude double precision,
  escalation_target public.escalation_target not null default 'none',
  escalated_at timestamptz,
  escalation_count int not null default 0,
  acknowledged_by uuid references public.profiles(id),
  acknowledged_at timestamptz,
  confirmed_valid boolean,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.incidents to authenticated;
grant all on public.incidents to service_role;
alter table public.incidents enable row level security;

create table public.incident_updates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  incident_id uuid not null references public.incidents(id) on delete cascade,
  status public.incident_status,
  severity public.incident_severity,
  note text,
  actor_id uuid references public.profiles(id),
  at timestamptz not null default now()
);
grant select, insert on public.incident_updates to authenticated;
grant all on public.incident_updates to service_role;
alter table public.incident_updates enable row level security;

create table public.incident_media (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  incident_id uuid not null references public.incidents(id) on delete cascade,
  storage_path text not null,
  uploaded_by uuid references public.profiles(id),
  delete_after timestamptz not null,
  created_at timestamptz not null default now()
);
grant select, insert on public.incident_media to authenticated;
grant all on public.incident_media to service_role;
alter table public.incident_media enable row level security;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;

create index on public.incidents(venue_id, status);
create index on public.incidents(reporter_id);
create index on public.incident_updates(incident_id, at);
create index on public.notifications(user_id, created_at desc);
create trigger incidents_updated_at before update on public.incidents for each row execute function public.set_updated_at();

-- Helper
create or replace function private.is_incident_reporter(_incident_id uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.incidents where id = _incident_id and reporter_id = auth.uid());
$$;
grant execute on function private.is_incident_reporter(uuid) to authenticated;

-- Escalation from severity
create or replace function private.incident_escalation()
returns trigger language plpgsql security definer set search_path = public, private as $$
declare _sev public.incident_severity := coalesce(new.confirmed_severity, new.reported_severity);
begin
  new.escalation_target := case _sev when 'critical' then 'emergency_response'::public.escalation_target
                                     when 'high' then 'manager'::public.escalation_target
                                     else 'none'::public.escalation_target end;
  if new.escalation_target <> 'none' and (tg_op = 'INSERT' or old.escalation_target is distinct from new.escalation_target) then
    new.escalated_at := now();
  end if;
  if new.status = 'resolved' and (tg_op = 'INSERT' or old.status is distinct from 'resolved') then
    new.resolved_at := now();
  end if;
  return new;
end $$;
create trigger incidents_escalation before insert or update on public.incidents
  for each row execute function private.incident_escalation();

create or replace function private.incident_after_change()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  -- alert managers when escalated
  if new.escalation_target <> 'none' and (tg_op = 'INSERT' or old.escalation_target is distinct from new.escalation_target) then
    insert into public.notifications (org_id, event_id, user_id, type, payload)
    select new.org_id, new.event_id, m.user_id, 'incident_alert',
      jsonb_build_object('incident_id', new.id, 'incident_number', new.incident_number,
        'severity', coalesce(new.confirmed_severity, new.reported_severity),
        'escalation_target', new.escalation_target, 'venue_id', new.venue_id)
    from public.memberships m
    where m.event_id = new.event_id and m.status = 'approved' and m.role in ('manager','admin')
      and (m.venue_id is null or m.venue_id = new.venue_id);
  end if;
  -- timeline + reporter notification
  if tg_op = 'INSERT' then
    insert into public.incident_updates (org_id, event_id, incident_id, status, severity, actor_id)
    values (new.org_id, new.event_id, new.id, new.status, new.reported_severity, new.reporter_id);
  elsif old.status is distinct from new.status then
    insert into public.incident_updates (org_id, event_id, incident_id, status, actor_id)
    values (new.org_id, new.event_id, new.id, new.status, auth.uid());
    insert into public.notifications (org_id, event_id, user_id, type, payload)
    values (new.org_id, new.event_id, new.reporter_id, 'incident_status',
      jsonb_build_object('incident_id', new.id, 'incident_number', new.incident_number, 'status', new.status));
  end if;
  return new;
end $$;
create trigger incidents_after_change after insert or update on public.incidents
  for each row execute function private.incident_after_change();

-- Policies
create policy "reporter or managers read incidents" on public.incidents for select to authenticated
  using (reporter_id = auth.uid() or private.is_event_manager(event_id));
create policy "members report incidents" on public.incidents for insert to authenticated
  with check (reporter_id = auth.uid() and private.is_event_member(event_id) and status = 'submitted');
create policy "managers triage incidents" on public.incidents for update to authenticated
  using (private.is_event_manager(event_id)) with check (private.is_event_manager(event_id));

create policy "reporter or managers read updates" on public.incident_updates for select to authenticated
  using (private.is_event_manager(event_id) or private.is_incident_reporter(incident_id));
create policy "managers add updates" on public.incident_updates for insert to authenticated
  with check (private.is_event_manager(event_id) and actor_id = auth.uid());

create policy "reporter or managers read media" on public.incident_media for select to authenticated
  using (private.is_event_manager(event_id) or private.is_incident_reporter(incident_id));
create policy "reporter uploads media" on public.incident_media for insert to authenticated
  with check (uploaded_by = auth.uid() and private.is_incident_reporter(incident_id));

create policy "read own notifications" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "mark own notifications read" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter publication supabase_realtime add table public.incidents, public.incident_updates, public.notifications;;
