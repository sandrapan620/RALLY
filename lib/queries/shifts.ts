import { useQuery } from '@tanstack/react-query';

import { isToday } from '@/lib/format';
import { mockApi } from '@/lib/mock/api';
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

/**
 * Today's shift (if any) and the next one after today, derived from the same list.
 * A dropped shift doesn't count: the volunteer won't be checking in for it.
 */
export function useTodayShift() {
  const query = useMyShifts();
  const shifts = (query.data ?? []).filter((s) => !s.dropped);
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

// "Can't make it" (useDropShift) lives in ./replacements, since it opens a replacement request.
