import { useSyncExternalStore } from 'react';

/**
 * TEMPORARY (DS-03): switches for previewing states in the sample data,
 * e.g. the "no shift today" Home or a failed incident send. Removed when FE-04 reads real data.
 */
type Scenario = { noShiftToday: boolean; incidentSendFails: boolean };

let current: Scenario = { noShiftToday: false, incidentSendFails: false };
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
