import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mockApi, type Task } from '@/lib/mock/api';

/** Volunteer tasks. TODO(FE-05): swap mockApi for supabase-js reads of task_assignments. */

const keys = {
  all: ['tasks'] as const,
  mine: ['tasks', 'mine'] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
};

export function useMyTasks() {
  return useQuery({
    queryKey: keys.mine,
    queryFn: () => mockApi.getMyTasks(),
    select: (tasks) => [...tasks].sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
  });
}

export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: keys.detail(id ?? ''),
    queryFn: () => mockApi.getTask(id ?? ''),
    enabled: Boolean(id),
  });
}

type SetCompletedVars = { id: string; completed: boolean };
type Snapshot = { list?: Task[]; detail?: Task | null };

/**
 * Optimistic task tick (AGENTS.md): the list and details update at once, roll back
 * on failure, and the screen shows a retry. Each attempt sends a fresh request_id;
 * a retry of the same attempt reuses it so the server can ignore duplicates.
 */
export function useSetTaskCompleted() {
  const client = useQueryClient();
  return useMutation<void, Error, SetCompletedVars & { requestId: string }, Snapshot>({
    mutationFn: ({ id, completed, requestId }) => mockApi.setTaskCompleted(id, completed, requestId),
    onMutate: async ({ id, completed }) => {
      await client.cancelQueries({ queryKey: keys.all });
      const snapshot: Snapshot = {
        list: client.getQueryData<Task[]>(keys.mine),
        detail: client.getQueryData<Task | null>(keys.detail(id)),
      };
      client.setQueryData<Task[]>(keys.mine, (list) =>
        list?.map((t) => (t.id === id ? { ...t, completed } : t)),
      );
      client.setQueryData<Task | null>(keys.detail(id), (task) => (task ? { ...task, completed } : task));
      return snapshot;
    },
    onError: (_error, { id }, snapshot) => {
      client.setQueryData(keys.mine, snapshot?.list);
      client.setQueryData(keys.detail(id), snapshot?.detail);
    },
    // The mock ledger is written only after completion succeeds; keep the star
    // balance and the history synchronized with that verified award.
    onSuccess: () => client.invalidateQueries({ queryKey: ['points'] }),
    onSettled: () => client.invalidateQueries({ queryKey: keys.all }),
  });
}
