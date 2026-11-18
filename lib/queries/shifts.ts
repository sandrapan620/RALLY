import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isToday } from '@/lib/format';
import { mockApi, type DropReason } from '@/lib/mock/api';
import { useScenario } from '@/lib/mock/scenario';

/** Volunteer shifts. TODO(FE-04): swap mockApi for supabase-js reads of shift_assignments. */

export function useMyShifts() {
  const { noShiftToday } = useScenario();
  return useQuery({
    queryKey: ['shifts', 'mine', { noShiftToday }],
    queryFn: () => mockApi.getMyShifts(),
    select: (shifts) => [...shifts].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  });
}

/** Today's shift (if any) and the next one after today, derived from the same list. */
export function useTodayShift() {
  const query = useMyShifts();
  const shifts = query.data ?? [];
  const today = shifts.find((s) => isToday(s.startsAt)) ?? null;
  const next = shifts.find((s) => !isToday(s.startsAt) && new Date(s.startsAt) > new Date()) ?? null;
  return { ...query, today, next };
}

export function useShift(id: string | undefined) {
  const { noShiftToday } = useScenario();
  return useQuery({
    queryKey: ['shifts', 'detail', id, { noShiftToday }],
    queryFn: () => mockApi.getShift(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useDropShift() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ shiftId, reason }: { shiftId: string; reason: DropReason }) =>
      mockApi.dropShift(shiftId, reason),
    onSuccess: () => client.invalidateQueries({ queryKey: ['shifts'] }),
  });
}
