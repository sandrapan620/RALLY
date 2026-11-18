import { useQuery } from '@tanstack/react-query';

import { mockApi } from '@/lib/mock/api';

/** Points history. The balance is usePoints in ./home. TODO(FE-07): read point_ledger from Supabase. */

export function usePointsHistory() {
  return useQuery({
    queryKey: ['points', 'history'],
    queryFn: () => mockApi.getPointsHistory(),
    select: (entries) => [...entries].sort((a, b) => b.at.localeCompare(a.at)),
  });
}
