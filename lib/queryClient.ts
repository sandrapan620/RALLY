import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client for server state.
 * Feature hooks live in lib/queries/<feature>.ts.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Volunteers often have weak signal at venues: retry a couple of times,
      // and treat data as fresh for 30 s to avoid refetch storms on tab switches.
      retry: 2,
      staleTime: 30_000,
    },
    mutations: {
      // Retried writes must carry a client request_id (AGENTS.md); don't auto-retry blindly.
      retry: 0,
    },
  },
});
