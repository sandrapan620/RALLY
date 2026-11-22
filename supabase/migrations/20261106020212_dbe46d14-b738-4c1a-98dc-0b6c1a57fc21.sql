create type public.conversation_kind as enum ('group_channel','announcements','org_broadcast','direct');
create type public.message_kind as enum ('text','voice','system');

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  kind public.conversation_kind not null,
  group_id uuid references public.groups(id) on delete cascade,
  title text,
  external_id text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (kind <> 'group_channel' or group_id is not null),
  check (kind = 'org_broadcast' or event_id is not null)
);
create unique index conversations_one_group_channel on public.conversations(group_id) where kind = 'group_channel';
create unique index conversations_one_announcements on public.conversations(event_id) where kind = 'announcements';
create unique index conversations_one_org_broadcast on public.conversations(org_id) where kind = 'org_broadcast';
grant select, insert on public.conversations to authenticated;
grant all on public.conversations to service_role;
alter table public.conversations enable row level security;

create table public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  muted boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);
grant select, insert, update, delete on public.conversation_members to authenticated;
grant all on public.conversation_members to service_role;
alter table public.conversation_members enable row level security;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  kind public.message_kind not null default 'text',
  body text,
  audio_path text,
  transcript text,
  metadata jsonb not null default '{}'::jsonb,
  external_id text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (body is not null or audio_path is not null)
);
grant select, insert, update on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;

create table public.message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (message_id, reporter_id)
);
grant select, insert, update on public.message_reports to authenticated;
grant all on public.message_reports to service_role;
alter table public.message_reports enable row level security;

create table public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
grant select, insert, delete on public.user_blocks to authenticated;
grant all on public.user_blocks to service_role;
alter table public.user_blocks enable row level security;

create index on public.messages(conversation_id, created_at desc);
create index on public.conversation_members(user_id);

-- Helpers
create or replace function private.can_read_conversation(_cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.conversation_members where conversation_id = _cid and user_id = auth.uid())
  or exists (select 1 from public.conversations c where c.id = _cid and (
       (c.kind = 'announcements' and private.is_event_member(c.event_id))
    or (c.kind = 'org_broadcast' and private.is_org_member(c.org_id))));
$$;
create or replace function private.can_post_conversation(_cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.conversations c where c.id = _cid and (
       (c.kind in ('direct','group_channel') and exists (select 1 from public.conversation_members cm
          where cm.conversation_id = c.id and cm.user_id = auth.uid()))
    or (c.kind = 'announcements' and private.is_event_manager(c.event_id))
    or (c.kind = 'org_broadcast' and exists (select 1 from public.memberships m
          where m.org_id = c.org_id and m.user_id = auth.uid() and m.status = 'approved' and m.role = 'admin'))))
  and not exists (select 1 from public.conversations c join public.conversation_members cm on cm.conversation_id = c.id
    join public.user_blocks b on b.blocker_id = cm.user_id and b.blocked_id = auth.uid()
    where c.id = _cid and c.kind = 'direct');
$$;
create or replace function private.is_direct_creator(_cid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.conversations where id = _cid and kind = 'direct' and created_by = auth.uid());
$$;
create or replace function private.manages_message(_mid uuid)
returns boolean language sql stable security definer set search_path = public, private as $$
  select exists (select 1 from public.messages m join public.conversations c on c.id = m.conversation_id
    where m.id = _mid and ((c.event_id is not null and private.is_event_manager(c.event_id))
      or (c.event_id is null and exists (select 1 from public.memberships x where x.org_id = c.org_id
        and x.user_id = auth.uid() and x.status = 'approved' and x.role in ('manager','admin')))));
$$;
grant execute on function private.can_read_conversation(uuid) to authenticated;
grant execute on function private.can_post_conversation(uuid) to authenticated;
grant execute on function private.is_direct_creator(uuid) to authenticated;
grant execute on function private.manages_message(uuid) to authenticated;

-- Auto channels
create or replace function private.on_org_created()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  insert into public.conversations (org_id, kind, title) values (new.id, 'org_broadcast', new.name) on conflict do nothing;
  return new;
end $$;
create trigger on_org_created after insert on public.organizations for each row execute function private.on_org_created();

create or replace function private.on_event_created()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  insert into public.conversations (org_id, event_id, kind, title) values (new.org_id, new.id, 'announcements', 'Announcements');
  return new;
end $$;
create trigger on_event_created after insert on public.events for each row execute function private.on_event_created();

create or replace function private.on_group_created()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  insert into public.conversations (org_id, event_id, kind, group_id, title, created_by)
  values (new.org_id, new.event_id, 'group_channel', new.id, new.name, new.created_by);
  return new;
end $$;
create trigger on_group_created after insert on public.groups for each row execute function private.on_group_created();

create or replace function private.sync_group_channel_member()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if tg_op = 'INSERT' then
    insert into public.conversation_members (conversation_id, user_id)
    select id, new.user_id from public.conversations where group_id = new.group_id and kind = 'group_channel'
    on conflict do nothing;
    return new;
  else
    delete from public.conversation_members cm using public.conversations c
      where c.id = cm.conversation_id and c.group_id = old.group_id and c.kind = 'group_channel' and cm.user_id = old.user_id;
    return old;
  end if;
end $$;
create trigger on_group_member_change after insert or delete on public.group_members
  for each row execute function private.sync_group_channel_member();

-- Backfill org channel for existing orgs (LA28)
insert into public.conversations (org_id, kind, title)
select id, 'org_broadcast', name from public.organizations on conflict do nothing;

-- Policies
create policy "read my conversations" on public.conversations for select to authenticated
  using (private.can_read_conversation(id) or (event_id is not null and private.is_event_manager(event_id)));
create policy "start direct conversation" on public.conversations for insert to authenticated
  with check (kind = 'direct' and created_by = auth.uid() and private.is_event_member(event_id));

create policy "read conversation members" on public.conversation_members for select to authenticated
  using (private.can_read_conversation(conversation_id));
create policy "add direct message members" on public.conversation_members for insert to authenticated
  with check (private.is_direct_creator(conversation_id)
    and (user_id = auth.uid() or private.shares_event_with(user_id))
    and not exists (select 1 from public.user_blocks b where b.blocker_id = user_id and b.blocked_id = auth.uid()));
create policy "update own conversation settings" on public.conversation_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "leave direct conversation" on public.conversation_members for delete to authenticated
  using (user_id = auth.uid());

create policy "read messages" on public.messages for select to authenticated
  using (private.can_read_conversation(conversation_id)
    and not exists (select 1 from public.user_blocks b where b.blocker_id = auth.uid() and b.blocked_id = messages.sender_id));
create policy "send messages" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and kind <> 'system' and private.can_post_conversation(conversation_id));
create policy "edit own messages" on public.messages for update to authenticated
  using (sender_id = auth.uid()) with check (sender_id = auth.uid());

create policy "report messages" on public.message_reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "read own or managed reports" on public.message_reports for select to authenticated
  using (reporter_id = auth.uid() or private.manages_message(message_id));
create policy "managers review reports" on public.message_reports for update to authenticated
  using (private.manages_message(message_id)) with check (private.manages_message(message_id));

create policy "read own blocks" on public.user_blocks for select to authenticated using (blocker_id = auth.uid());
create policy "block someone" on public.user_blocks for insert to authenticated with check (blocker_id = auth.uid());
create policy "unblock" on public.user_blocks for delete to authenticated using (blocker_id = auth.uid());

alter publication supabase_realtime add table public.messages;;
