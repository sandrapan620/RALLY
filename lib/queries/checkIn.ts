import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mockApi } from '@/lib/mock/api';

/** Check-in for one shift. TODO(BE check-in function): call the check-in Edge Function instead. */

const key = (shiftId: string) => ['checkIn', shiftId] as const;

export function useCheckInStatus(shiftId: string | undefined) {
  return useQuery({
    queryKey: key(shiftId ?? ''),
    queryFn: () => mockApi.getCheckIn(shiftId ?? ''),
    enabled: Boolean(shiftId),
  });
}

export function useCheckIn(shiftId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => mockApi.checkIn(shiftId, code),
    onSuccess: (checkIn) => client.setQueryData(key(shiftId), checkIn),
  });
}

export function useCheckOut(shiftId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => mockApi.checkOut(shiftId),
    onSuccess: (checkIn) => client.setQueryData(key(shiftId), checkIn),
  });
}
