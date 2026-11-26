import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreviewRole } from '@/lib/devRole';
import type { DropReason } from '@/lib/mock/api';
import { replacementsApi, type ReplacementRequest, type Scope } from '@/lib/mock/replacements';

/**
 * Shift replacement: volunteers answering cover requests, leads and managers
 * finding and confirming cover.
 * TODO(BE replacement): supabase-js reads of replacement_requests/offers (RLS
 * limits leads to their group), and RPCs for send, respond and confirm.
 */

const keys = {
  all: ['replacements'] as const,
  myOffers: ['replacements', 'myOffers'] as const,
  myOffer: (id: string) => ['replacements', 'myOffer', id] as const,
  requests: (scope: Scope) => ['replacements', 'requests', scope] as const,
  request: (id: string, scope: Scope) => ['replacements', 'request', id, scope] as const,
  candidates: (id: string, scope: Scope) => ['replacements', 'candidates', id, scope] as const,
};

/** Lead or manager scope. Local preview only; the server decides what each role can see. */
function useScope(): Scope {
  return usePreviewRole() === 'manager' ? 'manager' : 'lead';
}

/** A confirmed swap changes shifts and points too, so refresh those along with replacements. */
function useInvalidateAfterChange() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: keys.all }),
      client.invalidateQueries({ queryKey: ['shifts'] }),
      client.invalidateQueries({ queryKey: ['points'] }),
    ]);
}

// ── Volunteer ────────────────────────────────────────────────

/** "Can't make it": drops the shift and opens a request for the group. */
export function useDropShift() {
  const refresh = useInvalidateAfterChange();
  return useMutation({
    mutationFn: ({ shiftId, reason }: { shiftId: string; reason: DropReason }) => replacementsApi.requestCover(shiftId, reason),
    onSuccess: refresh,
  });
}

export function useMyCoverOffers() {
  return useQuery({ queryKey: keys.myOffers, queryFn: () => replacementsApi.getMyOffers() });
}

export function useMyCoverOffer(offerId: string | undefined) {
  return useQuery({
    queryKey: keys.myOffer(offerId ?? ''),
    queryFn: () => replacementsApi.getMyOffer(offerId ?? ''),
    enabled: Boolean(offerId),
  });
}

/** Accept or decline. Refreshes on error too: "taken" changes the offer on the server. */
export function useRespondToCover() {
  const client = useQueryClient();
  const refresh = useInvalidateAfterChange();
  return useMutation({
    mutationFn: ({ offerId, accept }: { offerId: string; accept: boolean }) => replacementsApi.respond(offerId, accept),
    // Show the server's answer at once, so the buttons don't flash back while refetching.
    onSuccess: (result) => client.setQueryData(keys.myOffer(result.offer.id), result),
    onSettled: refresh,
  });
}

// ── Lead / manager ───────────────────────────────────────────

const statusRank: Record<ReplacementRequest['status'], number> = { held: 0, open: 1, confirmed: 2 };

/** Needs confirming first, then finding cover (soonest shift first), then covered. */
export function useReplacementRequests() {
  const scope = useScope();
  return useQuery({
    queryKey: keys.requests(scope),
    queryFn: () => replacementsApi.getRequests(scope),
    select: (list) =>
      [...list].sort(
        (a, b) => statusRank[a.status] - statusRank[b.status] || a.shift.startsAt.localeCompare(b.shift.startsAt),
      ),
  });
}

/** Polls while someone may still accept. TODO(BE replacement): Realtime on replacement_offers instead. */
export function useReplacementRequest(id: string | undefined) {
  const scope = useScope();
  return useQuery({
    queryKey: keys.request(id ?? '', scope),
    queryFn: () => replacementsApi.getRequest(id ?? '', scope),
    enabled: Boolean(id),
    refetchInterval: (query) => (query.state.data?.status === 'open' && query.state.data.offers.length > 0 ? 5000 : false),
  });
}

export function useReplacementCandidates(id: string | undefined, enabled: boolean) {
  const scope = useScope();
  return useQuery({
    queryKey: keys.candidates(id ?? '', scope),
    queryFn: () => replacementsApi.getCandidates(id ?? '', scope),
    enabled: Boolean(id) && enabled,
  });
}

export function useSendCoverRequests() {
  const scope = useScope();
  const client = useQueryClient();
  const refresh = useInvalidateAfterChange();
  return useMutation({
    mutationFn: ({ requestId, volunteerIds }: { requestId: string; volunteerIds: string[] }) =>
      replacementsApi.sendOffers(requestId, volunteerIds, scope),
    onSuccess: (request) => client.setQueryData(keys.request(request.id, scope), request),
    onSettled: refresh,
  });
}

export function useConfirmCover() {
  const scope = useScope();
  const client = useQueryClient();
  const refresh = useInvalidateAfterChange();
  return useMutation({
    mutationFn: (requestId: string) => replacementsApi.confirm(requestId, scope),
    onSuccess: (request) => client.setQueryData(keys.request(request.id, scope), request),
    onSettled: refresh,
  });
}
