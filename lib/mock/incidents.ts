import { AppError } from '@/lib/errors';
import type { Severity } from '@/lib/theme';
import { getScenario } from './scenario';

/**
 * TEMPORARY (incidents preview): sample incidents standing in for `incidents`,
 * `incident_updates` and `incident_media` until the BE incident tasks land.
 * Only lib/queries/incidents.ts calls this. State is in memory and resets on reload.
 *
 * The rules mirror what the database will enforce (AGENTS.md):
 * - status only moves forward: submitted → under_review → in_progress → resolved
 * - a retried submit with the same request_id returns the first report
 * - volunteer severity is provisional until a manager confirms it
 */

export type IncidentType = 'medical' | 'safety' | 'security' | 'facilities' | 'lost_person' | 'other';
export type IncidentStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved';
export type IncidentLocation = { latitude: number; longitude: number };

export type IncidentUpdate = {
  id: string;
  kind: 'acknowledged' | 'severity' | 'status' | 'instruction';
  status?: IncidentStatus;
  severity?: Severity;
  note?: string;
  actorName: string;
  at: string;
};

export type Incident = {
  id: string;
  /** Short reference shown like a ticket number ("Report #1042"). */
  ref: string;
  type: IncidentType;
  reportedSeverity: Severity;
  /** Null until a manager confirms or changes the volunteer's severity. */
  confirmedSeverity: Severity | null;
  status: IncidentStatus;
  description: string;
  whereText: string;
  /** Captured once, when the report is sent. Null if permission was denied or no fix came back. */
  location: IncidentLocation | null;
  venueName: string;
  /** Local file for the preview. The real app stores a private Storage path and shows a signed URL. */
  photoUri: string | null;
  reporterId: string;
  reporterName: string;
  createdAt: string;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  /** When the reporter last opened it, for the "New update" badge in Chat → Your reports. */
  reporterSeenAt: string | null;
  updates: IncidentUpdate[];
};

export type NewIncident = {
  type: IncidentType;
  severity: Severity;
  description: string;
  whereText: string;
  photoUri: string | null;
  location: IncidentLocation | null;
  requestId: string;
};

export const STATUS_ORDER: IncidentStatus[] = ['submitted', 'under_review', 'in_progress', 'resolved'];

export const ME_ID = 'me';
const ME_NAME = 'Jenaba Sow';
/** The manager acting in the preview (matches the chat sample). */
const MANAGER_NAME = 'Sandra Pan';
const VENUE = 'Rose Bowl';

const DELAY_MS = 600;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

let nextId = 1;
let nextRef = 1045;
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${nextId++}`;

const incidents: Incident[] = [
  {
    id: 'i1',
    ref: '1044',
    type: 'medical',
    reportedSeverity: 'high',
    confirmedSeverity: null,
    status: 'submitted',
    description: 'Guest feeling faint in the sun. Sitting down in the shade, talking and alert.',
    whereText: 'Gate A, by the water table',
    location: { latitude: 34.1613, longitude: -118.1676 },
    venueName: VENUE,
    photoUri: null,
    reporterId: 'ari',
    reporterName: 'Ari Patel',
    createdAt: minutesAgo(4),
    acknowledgedBy: null,
    acknowledgedAt: null,
    reporterSeenAt: null,
    updates: [{ id: 'u1', kind: 'status', status: 'submitted', actorName: 'Ari Patel', at: minutesAgo(4) }],
  },
  {
    id: 'i2',
    ref: '1043',
    type: 'facilities',
    reportedSeverity: 'medium',
    confirmedSeverity: 'medium',
    status: 'under_review',
    description: 'Loose railing on the ramp up to section 12. It wobbles when people lean on it.',
    whereText: 'Ramp to section 12',
    location: { latitude: 34.1609, longitude: -118.1681 },
    venueName: VENUE,
    photoUri: null,
    reporterId: ME_ID,
    reporterName: ME_NAME,
    createdAt: minutesAgo(26),
    acknowledgedBy: MANAGER_NAME,
    acknowledgedAt: minutesAgo(22),
    // Seen before the manager's instruction, so it shows "New update".
    reporterSeenAt: minutesAgo(21),
    updates: [
      { id: 'u2', kind: 'status', status: 'submitted', actorName: ME_NAME, at: minutesAgo(26) },
      { id: 'u3', kind: 'severity', severity: 'medium', actorName: MANAGER_NAME, at: minutesAgo(22) },
      { id: 'u4', kind: 'status', status: 'under_review', actorName: MANAGER_NAME, at: minutesAgo(22) },
      {
        id: 'u5',
        kind: 'instruction',
        note: 'Thanks Jenaba. Please keep people off the ramp until facilities arrives.',
        actorName: MANAGER_NAME,
        at: minutesAgo(20),
      },
    ],
  },
  {
    id: 'i3',
    ref: '1042',
    type: 'security',
    reportedSeverity: 'medium',
    confirmedSeverity: 'low',
    status: 'in_progress',
    description: 'Queue at the north entrance is spilling into the walkway.',
    whereText: 'North entrance queue',
    location: null,
    venueName: VENUE,
    photoUri: null,
    reporterId: 'priya',
    reporterName: 'Jingwen Sun',
    createdAt: minutesAgo(52),
    acknowledgedBy: MANAGER_NAME,
    acknowledgedAt: minutesAgo(48),
    reporterSeenAt: null,
    updates: [
      { id: 'u6', kind: 'status', status: 'submitted', actorName: 'Jingwen Sun', at: minutesAgo(52) },
      { id: 'u7', kind: 'severity', severity: 'low', actorName: MANAGER_NAME, at: minutesAgo(48) },
      { id: 'u8', kind: 'status', status: 'under_review', actorName: MANAGER_NAME, at: minutesAgo(48) },
      { id: 'u9', kind: 'status', status: 'in_progress', actorName: MANAGER_NAME, at: minutesAgo(40) },
    ],
  },
  {
    id: 'i4',
    ref: '1031',
    type: 'safety',
    reportedSeverity: 'low',
    confirmedSeverity: 'low',
    status: 'resolved',
    description: 'Spilled drink on the concourse floor. Slippery.',
    whereText: 'Spill near Gate A',
    location: null,
    venueName: VENUE,
    photoUri: null,
    reporterId: ME_ID,
    reporterName: ME_NAME,
    createdAt: minutesAgo(60 * 48),
    acknowledgedBy: MANAGER_NAME,
    acknowledgedAt: minutesAgo(60 * 48 - 3),
    reporterSeenAt: minutesAgo(60 * 48 - 30),
    updates: [
      { id: 'u10', kind: 'status', status: 'submitted', actorName: ME_NAME, at: minutesAgo(60 * 48) },
      { id: 'u11', kind: 'status', status: 'under_review', actorName: MANAGER_NAME, at: minutesAgo(60 * 48 - 3) },
      { id: 'u12', kind: 'status', status: 'in_progress', actorName: MANAGER_NAME, at: minutesAgo(60 * 48 - 5) },
      { id: 'u13', kind: 'status', status: 'resolved', actorName: MANAGER_NAME, at: minutesAgo(60 * 48 - 20) },
    ],
  },
];

/** request_id → incident id, so a retried submit returns the first report. */
const submitRequests = new Map<string, string>();

const copy = (incident: Incident): Incident => ({ ...incident, updates: incident.updates.map((u) => ({ ...u })) });

function find(id: string): Incident {
  const incident = incidents.find((i) => i.id === id);
  if (!incident) throw new AppError('UNKNOWN');
  return incident;
}

function acknowledge(incident: Incident, at: string): void {
  if (incident.acknowledgedAt) return;
  incident.acknowledgedBy = MANAGER_NAME;
  incident.acknowledgedAt = at;
  incident.updates.push({ id: uid('u'), kind: 'acknowledged', actorName: MANAGER_NAME, at });
}

export const incidentsApi = {
  /** Reports the signed-in volunteer sent, newest first. */
  async getMyIncidents(): Promise<Incident[]> {
    await wait();
    return incidents.filter((i) => i.reporterId === ME_ID).map(copy);
  },
  /** Every incident at the manager's venue. */
  async getVenueIncidents(): Promise<Incident[]> {
    await wait();
    return incidents.map(copy);
  },
  /** The reporter opening their own report marks its updates seen (like conversation_members.last_read_at). */
  async getIncident(id: string, asReporter = false): Promise<Incident | null> {
    await wait();
    const incident = incidents.find((i) => i.id === id);
    if (!incident) return null;
    const seenBefore = copy(incident);
    if (asReporter && incident.reporterId === ME_ID) incident.reporterSeenAt = new Date().toISOString();
    return seenBefore;
  },
  async submit(input: NewIncident): Promise<Incident> {
    await wait();
    if (getScenario().incidentSendFails) throw new AppError('INCIDENT_NOT_SENT');
    const existingId = submitRequests.get(input.requestId);
    if (existingId) return copy(find(existingId));

    const at = new Date().toISOString();
    const incident: Incident = {
      id: uid('i'),
      ref: String(nextRef++),
      type: input.type,
      reportedSeverity: input.severity,
      confirmedSeverity: null,
      status: 'submitted',
      description: input.description.trim(),
      whereText: input.whereText.trim(),
      location: input.location,
      venueName: VENUE,
      photoUri: input.photoUri,
      reporterId: ME_ID,
      reporterName: ME_NAME,
      createdAt: at,
      acknowledgedBy: null,
      acknowledgedAt: null,
      reporterSeenAt: at,
      updates: [{ id: uid('u'), kind: 'status', status: 'submitted', actorName: ME_NAME, at }],
    };
    incidents.unshift(incident);
    submitRequests.set(input.requestId, incident.id);
    return copy(incident);
  },
  async acknowledge(id: string): Promise<Incident> {
    await wait();
    const incident = find(id);
    acknowledge(incident, new Date().toISOString());
    return copy(incident);
  },
  /** Confirming severity also acknowledges: the manager has seen the report. */
  async confirmSeverity(id: string, severity: Severity): Promise<Incident> {
    await wait();
    const incident = find(id);
    const at = new Date().toISOString();
    acknowledge(incident, at);
    incident.confirmedSeverity = severity;
    incident.updates.push({ id: uid('u'), kind: 'severity', severity, actorName: MANAGER_NAME, at });
    return copy(incident);
  },
  async sendInstruction(id: string, note: string): Promise<Incident> {
    await wait();
    const incident = find(id);
    incident.updates.push({ id: uid('u'), kind: 'instruction', note: note.trim(), actorName: MANAGER_NAME, at: new Date().toISOString() });
    return copy(incident);
  },
  /** Only the next status is allowed, as the database will enforce. */
  async setStatus(id: string, status: IncidentStatus): Promise<Incident> {
    await wait();
    const incident = find(id);
    const next = STATUS_ORDER[STATUS_ORDER.indexOf(incident.status) + 1];
    if (status !== next) throw new AppError('INCIDENT_BAD_STATUS');
    const at = new Date().toISOString();
    acknowledge(incident, at);
    incident.status = status;
    incident.updates.push({ id: uid('u'), kind: 'status', status, actorName: MANAGER_NAME, at });
    return copy(incident);
  },
};
