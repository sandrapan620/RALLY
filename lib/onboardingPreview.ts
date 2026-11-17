import { useSyncExternalStore } from 'react';

export type OnboardingRole = 'volunteer' | 'lead' | 'manager';

export type OnboardingPreviewState = {
  email: string;
  emailVerified: boolean;
  ageConfirmed: boolean;
  eventCode: string;
  roleRequest: OnboardingRole | null;
  groupConfirmed: boolean;
  notificationsChoice: 'allowed' | 'skipped' | null;
};

const initialState: OnboardingPreviewState = {
  email: '',
  emailVerified: false,
  ageConfirmed: false,
  eventCode: '',
  roleRequest: null,
  groupConfirmed: false,
  notificationsChoice: null,
};

let state = initialState;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): OnboardingPreviewState {
  return state;
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function updateOnboardingPreview(patch: Partial<OnboardingPreviewState>): void {
  state = { ...state, ...patch };
  notify();
}

export function resetOnboardingPreview(): void {
  state = initialState;
  notify();
}

export function useOnboardingPreview(): OnboardingPreviewState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
