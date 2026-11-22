import * as Location from 'expo-location';

import type { IncidentLocation } from '@/lib/mock/incidents';

const FIX_TIMEOUT_MS = 4000;

/**
 * One location fix for an incident report (AGENTS.md: location is captured only
 * when an incident is submitted, never in the background).
 *
 * Never blocks the report: if permission is denied, location is off, or no fix
 * arrives within a few seconds, the report is sent without a location.
 */
export async function captureIncidentLocation(): Promise<IncidentLocation | null> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return null;

    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), FIX_TIMEOUT_MS));
    const fix = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      timeout,
    ]);
    const position = fix ?? (await Location.getLastKnownPositionAsync());
    if (!position) return null;
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch {
    return null;
  }
}
