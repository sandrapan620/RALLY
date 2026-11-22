create schema if not exists private;
grant usage on schema private to authenticated, service_role;
alter function public.has_event_role(uuid, public.member_role[]) set schema private;
alter function public.is_event_member(uuid) set schema private;
alter function public.is_event_manager(uuid) set schema private;
alter function public.is_org_member(uuid) set schema private;
alter function public.is_group_lead(uuid) set schema private;
alter function public.is_group_member(uuid) set schema private;
alter function public.shares_event_with(uuid) set schema private;
alter function public.leads_shift(uuid) set schema private;
alter function public.leads_task(uuid) set schema private;
alter function public.owns_assignment(uuid) set schema private;
alter function public.has_offer_for(uuid) set schema private;
alter function public.can_manage_request(uuid) set schema private;
alter function public.handle_new_user() set schema private;
-- bodies call each other unqualified; let them resolve in both schemas
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'private' loop
    execute format('alter function %s set search_path = public, private', f);
  end loop;
end $$;;
