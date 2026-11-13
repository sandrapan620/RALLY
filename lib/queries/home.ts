import { useQuery } from '@tanstack/react-query';

import { mockApi } from '@/lib/mock/api';

/** Home data besides shifts. TODO(FE-04): profiles, point_ledger sum and announcements from Supabase. */

export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: () => mockApi.getMe() });
}

export function usePoints() {
  return useQuery({ queryKey: ['points', 'mine'], queryFn: () => mockApi.getPoints() });
}

export function useTopAlert() {
  return useQuery({ queryKey: ['alerts', 'top'], queryFn: () => mockApi.getAlert() });
}
