import { useSyncExternalStore } from 'react';

/**
 * TEMPORARY (DS-03): switches for previewing states in the sample data,
 * e.g. the "no shift today" Home. Removed when FE-04 reads real shifts.
 */
type Scenario = { noShiftToday: boolean };

let current: Scenario = { noShiftToday: false };
const listeners = new Set<() => void>();

export function getScenario(): Scenario {
  return current;
}

export function setScenario(next: Partial<Scenario>): void {
  current = { ...current, ...next };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useScenario(): Scenario {
  return useSyncExternalStore(subscribe, getScenario);
}
