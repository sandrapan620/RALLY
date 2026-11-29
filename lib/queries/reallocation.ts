import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { LEAD_TEAM_ID, reallocationApi } from '@/lib/mock/reallocation';

/**
 * Pitch demo: adaptive rebalance (forecast, moves, lead approval, team points).
 * TODO(BE): an RPC that runs the model in the database, if this survives the pitch.
 */

const keys = {
  all: ['rebalance'] as const,
  plan: ['rebalance', 'plan'] as const,
  performance: ['rebalance', 'performance'] as const,
  pool: (teamId: string) => ['rebalance', 'pool', teamId] as const,
};

/** Team points also change balances and Maya's history. */
function useRefresh() {
  const client = useQueryClient();
  return () =>
    Promise.all([keys.all, ['manage'], ['points']].map((queryKey) => client.invalidateQueries({ queryKey })));
}

export function useRebalancePlan() {
  return useQuery({ queryKey: keys.plan, queryFn: () => reallocationApi.getPlan() });
}

export function useTeamPerformance() {
  return useQuery({ queryKey: keys.performance, queryFn: () => reallocationApi.getTeamPerformance() });
}

/** The demo lead's team (Gate crew). */
export function useLeadTeamPool() {
  return useQuery({ queryKey: keys.pool(LEAD_TEAM_ID), queryFn: () => reallocationApi.getTeamPool(LEAD_TEAM_ID) });
}

export function useSendToLeads() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => reallocationApi.sendToLeads(), onSuccess: refresh });
}

export function useApproveMoves() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => reallocationApi.approveMoves(), onSuccess: refresh });
}

export function useAwardTeamPoints() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ teamId, amount, reason }: { teamId: string; amount: number; reason: string }) =>
      reallocationApi.awardTeamPoints(teamId, amount, reason),
    onSuccess: refresh,
  });
}

export function useSplitTeamPoints() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ personIds, reason }: { personIds: string[]; reason: string }) =>
      reallocationApi.splitTeamPoints(LEAD_TEAM_ID, personIds, reason),
    onSuccess: refresh,
  });
}

export function useResetRebalance() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: () => reallocationApi.reset(), onSuccess: refresh });
}
