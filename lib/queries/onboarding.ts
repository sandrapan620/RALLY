import { useMutation, useQuery } from '@tanstack/react-query';

import { mockApi, type RequestedRole } from '@/lib/mock/api';

/** Onboarding writes. TODO(FE-03/BE-07): swap mockApi for Supabase Auth + RPCs. */

export function useSendCode() {
  return useMutation({ mutationFn: (email: string) => mockApi.sendCode(email) });
}

export function useVerifyCode() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) => mockApi.verifyCode(email, code),
  });
}

export function useConfirmAge() {
  return useMutation({ mutationFn: () => mockApi.confirmAge() });
}

export function useJoinEvent() {
  return useMutation({ mutationFn: (code: string) => mockApi.joinEvent(code) });
}

export function useRequestRole() {
  return useMutation({ mutationFn: (role: RequestedRole) => mockApi.requestRole(role) });
}

export function useMyGroup() {
  return useQuery({ queryKey: ['group', 'mine'], queryFn: () => mockApi.getMyGroup() });
}
