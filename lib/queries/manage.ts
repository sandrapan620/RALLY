import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreviewRole } from '@/lib/devRole';
import { manageApi, type Scope, type ShiftInput, type TaskInput } from '@/lib/mock/manage';

/**
 * Lead and manager tools: groups, shifts, tasks, profile and point adjustments.
 * TODO(BE): supabase-js reads (RLS limits leads to their group) and RPCs that
 * also write audit_log, instead of manageApi.
 */

const keys = {
  all: ['manage'] as const,
  profile: (role: string) => ['manage', 'profile', role] as const,
  people: ['manage', 'people'] as const,
  groups: (scope: Scope) => ['manage', 'groups', scope] as const,
  shifts: (scope: Scope) => ['manage', 'shifts', scope] as const,
  allShifts: ['manage', 'shifts', 'all'] as const,
  tasks: (scope: Scope) => ['manage', 'tasks', scope] as const,
  points: ['manage', 'points'] as const,
};

/** Lead or manager scope. Local preview only; the server decides what each role can change. */
export function useScope(): Scope {
  return usePreviewRole() === 'manager' ? 'manager' : 'lead';
}

/** Manager-side edits also change what volunteers see, so refresh their data too. */
function useRefreshAll() {
  const client = useQueryClient();
  return () =>
    Promise.all(
      [keys.all, ['shifts'], ['tasks'], ['points'], ['dashboard'], ['chat']].map((queryKey) =>
        client.invalidateQueries({ queryKey }),
      ),
    );
}

export function useProfile() {
  const role = usePreviewRole() ?? 'volunteer';
  return useQuery({ queryKey: keys.profile(role), queryFn: () => manageApi.getProfile(role) });
}

export function usePeople() {
  return useQuery({ queryKey: keys.people, queryFn: () => manageApi.getPeople() });
}

export function useGroups() {
  const scope = useScope();
  return useQuery({ queryKey: keys.groups(scope), queryFn: () => manageApi.getGroups(scope) });
}

export function useManagedShifts() {
  const scope = useScope();
  return useQuery({
    queryKey: keys.shifts(scope),
    queryFn: () => manageApi.getShifts(scope),
    select: (list) => [...list].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  });
}

/** Every shift at the venue, for flagging overlaps in the shift editor. */
export function useAllShifts() {
  return useQuery({ queryKey: keys.allShifts, queryFn: () => manageApi.getAllShifts() });
}

export function useManagedTasks() {
  const scope = useScope();
  return useQuery({
    queryKey: keys.tasks(scope),
    queryFn: () => manageApi.getTasks(scope),
    // Open tasks first, soonest due first.
    select: (list) => [...list].sort((a, b) => Number(a.completed) - Number(b.completed) || a.dueAt.localeCompare(b.dueAt)),
  });
}

export function usePointsRows() {
  return useQuery({
    queryKey: keys.points,
    queryFn: () => manageApi.getPointsRows(),
    select: (rows) => [...rows].sort((a, b) => a.name.localeCompare(b.name)),
  });
}

export function useSaveShift() {
  const scope = useScope();
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: ShiftInput }) => manageApi.saveShift(id, input, scope),
    onSuccess: refresh,
  });
}

export function useSaveTask() {
  const scope = useScope();
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: TaskInput }) => manageApi.saveTask(id, input, scope),
    onSuccess: refresh,
  });
}

export function useCreateGroup() {
  const refresh = useRefreshAll();
  return useMutation({ mutationFn: (name: string) => manageApi.createGroup(name), onSuccess: refresh });
}

export function useSetLead() {
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: ({ groupId, personId }: { groupId: string; personId: string }) => manageApi.setLead(groupId, personId),
    onSuccess: refresh,
  });
}

export function useAddPoints() {
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: ({ personId, amount, reason }: { personId: string; amount: number; reason: string }) =>
      manageApi.addPoints(personId, amount, reason),
    onSuccess: refresh,
  });
}
