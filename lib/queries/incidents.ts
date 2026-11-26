import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreviewRole } from '@/lib/devRole';
import { captureIncidentLocation } from '@/lib/incidentLocation';
import { incidentsApi, type Incident, type IncidentStatus, type NewIncident } from '@/lib/mock/incidents';
import type { Severity } from '@/lib/theme';

/**
 * Incident reports and triage.
 * TODO(BE incidents): supabase-js reads of incidents + incident_updates, the submit
 * RPC (deduped on request_id), photo upload to the private bucket, and Realtime on
 * the manager queue instead of incidentsApi.
 */

const keys = {
  all: ['incidents'] as const,
  mine: ['incidents', 'mine'] as const,
  venue: ['incidents', 'venue'] as const,
  detail: (id: string) => ['incidents', 'detail', id] as const,
};

const severityRank: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

/** What the queue sorts by: the manager's severity once confirmed, the volunteer's until then. */
export function effectiveSeverity(incident: Incident): Severity {
  return incident.confirmedSeverity ?? incident.reportedSeverity;
}

/** High/critical reports nobody has acknowledged yet (these page every manager until one does). */
export function needsAcknowledgement(incident: Incident): boolean {
  const severity = effectiveSeverity(incident);
  return (severity === 'high' || severity === 'critical') && !incident.acknowledgedAt && incident.status !== 'resolved';
}

const newestFirst = (a: Incident, b: Incident) => b.createdAt.localeCompare(a.createdAt);

/** The most recent thing that happened on a report (its submission, at the least). */
export function latestUpdate(incident: Incident) {
  return incident.updates.reduce((latest, u) => (u.at > latest.at ? u : latest), incident.updates[0]);
}

/** A manager did something since the reporter last opened it ("New update" in Your reports). */
export function hasNewUpdate(incident: Incident): boolean {
  const latest = latestUpdate(incident);
  if (!latest || latest.actorName === incident.reporterName) return false;
  return !incident.reporterSeenAt || latest.at > incident.reporterSeenAt;
}

/** Ticket order: open before resolved, then most recent activity first. */
function ticketOrder(a: Incident, b: Incident): number {
  const resolved = Number(a.status === 'resolved') - Number(b.status === 'resolved');
  return resolved !== 0 ? resolved : latestUpdate(b).at.localeCompare(latestUpdate(a).at);
}

/** Unacknowledged high/critical first, then by severity, then newest. */
function queueOrder(a: Incident, b: Incident): number {
  const ack = Number(needsAcknowledgement(b)) - Number(needsAcknowledgement(a));
  if (ack !== 0) return ack;
  const rank = severityRank[effectiveSeverity(a)] - severityRank[effectiveSeverity(b)];
  return rank !== 0 ? rank : newestFirst(a, b);
}

/** The volunteer's own reports, as tickets in Chat → Your reports. */
export function useMyIncidents() {
  return useQuery({
    queryKey: keys.mine,
    queryFn: () => incidentsApi.getMyIncidents(),
    select: (list) => [...list].sort(ticketOrder),
  });
}

/** Manager queue for the venue, sorted for triage. */
export function useIncidentQueue() {
  return useQuery({
    queryKey: keys.venue,
    queryFn: () => incidentsApi.getVenueIncidents(),
    select: (list) => [...list].sort(queueOrder),
  });
}

/** Open (not resolved) incidents, for the manager's Incidents tab badge. */
export function useOpenIncidentCount() {
  return useQuery({
    queryKey: keys.venue,
    queryFn: () => incidentsApi.getVenueIncidents(),
    select: (list) => list.filter((i) => i.status !== 'resolved').length,
  });
}

export function useIncident(id: string | undefined) {
  const client = useQueryClient();
  const asReporter = usePreviewRole() !== 'manager';
  return useQuery({
    queryKey: keys.detail(id ?? ''),
    queryFn: async () => {
      const incident = await incidentsApi.getIncident(id ?? '', asReporter);
      // Opening your report marks it seen, so refresh the "New update" badges.
      if (asReporter) void client.invalidateQueries({ queryKey: keys.mine });
      return incident;
    },
    enabled: Boolean(id),
  });
}

/**
 * Send a report. Not optimistic on purpose (AGENTS.md): the screen shows "sent"
 * only after the server returns the saved incident. Location is read here, at
 * send time, and nowhere else.
 */
export function useSubmitIncident() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<NewIncident, 'location'>) => {
      const location = await captureIncidentLocation();
      return incidentsApi.submit({ ...input, location });
    },
    onSuccess: (incident) => {
      client.setQueryData(keys.detail(incident.id), incident);
      void client.invalidateQueries({ queryKey: keys.all });
    },
  });
}

/** Manager triage actions share one shape: change the incident, then refresh queue and detail. */
function useTriageMutation<TVars>(mutationFn: (vars: TVars) => Promise<Incident>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (incident) => {
      client.setQueryData(keys.detail(incident.id), incident);
      void client.invalidateQueries({ queryKey: keys.all });
    },
  });
}

export function useAcknowledgeIncident() {
  return useTriageMutation((id: string) => incidentsApi.acknowledge(id));
}

export function useConfirmSeverity() {
  return useTriageMutation(({ id, severity }: { id: string; severity: Severity }) =>
    incidentsApi.confirmSeverity(id, severity),
  );
}

export function useSendInstruction() {
  return useTriageMutation(({ id, note }: { id: string; note: string }) => incidentsApi.sendInstruction(id, note));
}

export function useSetIncidentStatus() {
  return useTriageMutation(({ id, status }: { id: string; status: IncidentStatus }) =>
    incidentsApi.setStatus(id, status),
  );
}
