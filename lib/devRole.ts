import { useSyncExternalStore } from 'react';

/**
 * TEMPORARY (FE-01 scaffold): which role's tabs to show, so the team can click
 * through the placeholder screens before sign-in exists.
 *
 * The auth task replaces this with the signed-in user's membership role from
 * Supabase. It is local UI state only and grants no permissions — RLS on the
 * server decides what each user can read or change.
 */
export type PreviewRole = 'volunteer' | 'lead' | 'manager';

let current: PreviewRole | null = null;
const listeners = new Set<() => void>();

export function setPreviewRole(role: PreviewRole | null): void {
  current = role;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePreviewRole(): PreviewRole | null {
  return useSyncExternalStore(subscribe, () => current);
}
