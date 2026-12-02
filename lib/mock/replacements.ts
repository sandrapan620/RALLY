import { AppError } from '@/lib/errors';
import { awardPoints, currentShifts, shiftChanges, type DropReason } from './api';

/**
 * TEMPORARY (shift replacement preview): sample `replacement_requests` and
 * `replacement_offers` until the BE replacement tasks land. Only
 * lib/queries/replacements.ts calls this. State is in memory and resets on reload.
 *
 * The rules mirror AGENTS.md "Replacement":
 * - a volunteer drops a shift with a reason → a request opens for their group
 * - a lead or manager asks eligible volunteers: same group, not the dropper, no overlapping shift
 * - the first to accept is held; anyone accepting after that is told it's taken
 * - a lead or manager confirms, which swaps both assignments in one transaction
 *   and awards the cover points (from points_rules)
 */

export type ReplacementStatus = 'open' | 'held' | 'confirmed';
export type OfferStatus = 'sent' | 'accepted' | 'declined' | 'too_late';

export type ShiftSummary = {
  id: string;
  roleName: string;
  venueName: string;
  groupId: string;
  groupName: string;
  leadName: string;
  startsAt: string;
  endsAt: string;
};

export type ReplacementOffer = {
  id: string;
  requestId: string;
  volunteerId: string;
  volunteerName: string;
  status: OfferStatus;
  sentByName: string;
  sentAt: string;
  respondedAt: string | null;
};

export type ReplacementRequest = {
  id: string;
  shift: ShiftSummary;
  droppedById: string;
  droppedByName: string;
  /** Visible to leads and managers only; never shown to the people asked to cover. */
  reason: DropReason;
  createdAt: string;
  status: ReplacementStatus;
  /** Points the cover earns once confirmed. Placeholder until PM-03 sets values. */
  coverPoints: number;
  offers: ReplacementOffer[];
  confirmedByName: string | null;
  confirmedAt: string | null;
};

export type Candidate = {
  id: string;
  name: string;
  /** Can be asked now. */
  eligible: boolean;
  /** Why not: busy on an overlapping shift (with that shift's times). */
  conflict: { startsAt: string; endsAt: string; roleName: string } | null;
  /** Already asked: the offer's current status. */
  offerStatus: OfferStatus | null;
};

/** What a volunteer sees when asked to cover. */
export type CoverOffer = { offer: ReplacementOffer; request: ReplacementRequest };

export type Scope = 'lead' | 'manager';

export const ME_ID = 'me';
const ME_NAME = 'Jenaba Sow';
const LEAD_GROUP_ID = 'b';
/** Who acts in the preview for each role (matches the chat sample). */
const ACTOR: Record<Scope, string> = { lead: 'Chelsea Lee', manager: 'Sandra Pan' };
const COVER_POINTS = 30;
/** Sample volunteers can't tap anything, so the first one asked "accepts" after this long. */
const SIMULATED_ACCEPT_MS = 6000;
const VENUE = 'Rose Bowl';

const DELAY_MS = 450;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

function at(dayOffset: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

let nextId = 1;
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${nextId++}`;

const groups: Record<string, { name: string; leadName: string }> = {
  b: { name: 'Group B · Gate crew', leadName: 'Chelsea Lee' },
  c: { name: 'Group C · Wayfinding', leadName: 'Casey Morgan' },
};

type Member = { id: string; name: string; groupId: string };
const members: Member[] = [
  { id: ME_ID, name: ME_NAME, groupId: 'b' },
  { id: 'ari', name: 'Ari Patel', groupId: 'b' },
  { id: 'lena', name: 'Lena Ortiz', groupId: 'b' },
  { id: 'marcus', name: 'Marcus Chen', groupId: 'b' },
  { id: 'dev', name: 'Dev Kapoor', groupId: 'b' },
  { id: 'priya', name: 'Jingwen Sun', groupId: 'c' },
  { id: 'tom', name: 'Tom Brooks', groupId: 'c' },
  { id: 'kim', name: 'Kim Nguyen', groupId: 'c' },
];

type Busy = { startsAt: string; endsAt: string; roleName: string };

/** Other volunteers' shifts, for the overlap rule. Maya's come from the main sample. */
function busyTimes(memberId: string): Busy[] {
  if (memberId === ME_ID) return currentShifts().filter((s) => !s.dropped);
  const others: Record<string, Busy[]> = {
    ari: [{ startsAt: at(0, 14), endsAt: at(0, 18), roleName: 'Bag check' }],
    lena: [{ startsAt: at(1, 9), endsAt: at(1, 13), roleName: 'Gate greeter' }],
    marcus: [{ startsAt: at(2, 9), endsAt: at(2, 12), roleName: 'Gate greeter' }],
    priya: [{ startsAt: at(1, 8), endsAt: at(1, 12), roleName: 'Wayfinding' }],
  };
  return others[memberId] ?? [];
}

const overlaps = (a: Busy, b: { startsAt: string; endsAt: string }) => a.startsAt < b.endsAt && b.startsAt < a.endsAt;

function shiftFor(id: string, groupId: string, roleName: string, startsAt: string, endsAt: string): ShiftSummary {
  const g = groups[groupId];
  return { id, roleName, venueName: VENUE, groupId, groupName: g.name, leadName: g.leadName, startsAt, endsAt };
}

const requests: ReplacementRequest[] = [
  {
    id: 'r1',
    shift: shiftFor('x1', 'b', 'Gate greeter', at(2, 10), at(2, 14)),
    droppedById: 'ari',
    droppedByName: 'Ari Patel',
    reason: 'sick',
    createdAt: minutesAgo(180),
    status: 'open',
    coverPoints: COVER_POINTS,
    offers: [
      { id: 'o1', requestId: 'r1', volunteerId: ME_ID, volunteerName: ME_NAME, status: 'sent', sentByName: 'Chelsea Lee', sentAt: minutesAgo(50), respondedAt: null },
      { id: 'o2', requestId: 'r1', volunteerId: 'lena', volunteerName: 'Lena Ortiz', status: 'declined', sentByName: 'Chelsea Lee', sentAt: minutesAgo(50), respondedAt: minutesAgo(30) },
    ],
    confirmedByName: null,
    confirmedAt: null,
  },
  {
    id: 'r2',
    shift: shiftFor('x2', 'b', 'Bag check', at(0, 15), at(0, 19)),
    droppedById: 'marcus',
    droppedByName: 'Marcus Chen',
    reason: 'travel',
    createdAt: minutesAgo(20),
    status: 'open',
    coverPoints: COVER_POINTS,
    offers: [],
    confirmedByName: null,
    confirmedAt: null,
  },
  {
    id: 'r3',
    shift: shiftFor('x3', 'c', 'Wayfinding', at(1, 9), at(1, 13)),
    droppedById: 'tom',
    droppedByName: 'Tom Brooks',
    reason: 'family',
    createdAt: minutesAgo(120),
    status: 'held',
    coverPoints: COVER_POINTS,
    offers: [
      { id: 'o3', requestId: 'r3', volunteerId: 'kim', volunteerName: 'Kim Nguyen', status: 'accepted', sentByName: 'Sandra Pan', sentAt: minutesAgo(90), respondedAt: minutesAgo(40) },
    ],
    confirmedByName: null,
    confirmedAt: null,
  },
];

const copy = (r: ReplacementRequest): ReplacementRequest => ({ ...r, shift: { ...r.shift }, offers: r.offers.map((o) => ({ ...o })) });
const inScope = (r: ReplacementRequest, scope: Scope) => scope === 'manager' || r.shift.groupId === LEAD_GROUP_ID;

function findRequest(id: string, scope?: Scope): ReplacementRequest {
  const request = requests.find((r) => r.id === id);
  // RLS stand-in: a lead only reaches requests for their own group.
  if (!request || (scope && !inScope(request, scope))) throw new AppError('NOT_YOUR_GROUP');
  return request;
}

function findMyOffer(offerId: string): { offer: ReplacementOffer; request: ReplacementRequest } {
  for (const request of requests) {
    const offer = request.offers.find((o) => o.id === offerId && o.volunteerId === ME_ID);
    if (offer) return { offer, request };
  }
  throw new AppError('NOT_YOUR_SHIFT');
}

export const replacementsApi = {
  // ── Volunteer ──────────────────────────────────────────────

  /** "Can't make it": marks Maya's assignment dropped and opens a request for her group. */
  async requestCover(shiftId: string, reason: DropReason): Promise<void> {
    await wait();
    const shift = currentShifts().find((s) => s.id === shiftId);
    if (!shift) throw new AppError('NOT_YOUR_SHIFT');
    if (requests.some((r) => r.shift.id === shiftId && r.status !== 'confirmed')) return;
    shiftChanges.markDropped(shiftId);
    requests.unshift({
      id: uid('r'),
      shift: shiftFor(shift.id, LEAD_GROUP_ID, shift.roleName, shift.startsAt, shift.endsAt),
      droppedById: ME_ID,
      droppedByName: ME_NAME,
      reason,
      createdAt: new Date().toISOString(),
      status: 'open',
      coverPoints: COVER_POINTS,
      offers: [],
      confirmedByName: null,
      confirmedAt: null,
    });
  },

  /** Requests Maya was asked to cover, newest first. */
  async getMyOffers(): Promise<CoverOffer[]> {
    await wait();
    return requests
      .flatMap((request) => request.offers.filter((o) => o.volunteerId === ME_ID).map((offer) => ({ offer, request })))
      .map(({ offer, request }) => ({ offer: { ...offer }, request: copy(request) }))
      .sort((a, b) => b.offer.sentAt.localeCompare(a.offer.sentAt));
  },

  async getMyOffer(offerId: string): Promise<CoverOffer | null> {
    await wait();
    try {
      const { offer, request } = findMyOffer(offerId);
      return { offer: { ...offer }, request: copy(request) };
    } catch {
      return null;
    }
  },

  /** First to accept is held. Accepting after that marks the offer too late and says so. */
  async respond(offerId: string, accept: boolean): Promise<CoverOffer> {
    await wait();
    const { offer, request } = findMyOffer(offerId);
    const now = new Date().toISOString();
    if (offer.status === 'accepted' && accept) return { offer: { ...offer }, request: copy(request) };
    if (offer.status !== 'sent') throw new AppError('REPLACEMENT_TAKEN');

    if (!accept) {
      offer.status = 'declined';
      offer.respondedAt = now;
    } else if (request.status !== 'open') {
      offer.status = 'too_late';
      offer.respondedAt = now;
      throw new AppError('REPLACEMENT_TAKEN');
    } else if (busyTimes(ME_ID).some((b) => overlaps(b, request.shift))) {
      throw new AppError('SHIFT_OVERLAP');
    } else {
      offer.status = 'accepted';
      offer.respondedAt = now;
      request.status = 'held';
    }
    return { offer: { ...offer }, request: copy(request) };
  },

  // ── Lead / manager ─────────────────────────────────────────

  /** A lead sees their group's requests; a manager sees the venue's. */
  async getRequests(scope: Scope): Promise<ReplacementRequest[]> {
    await wait();
    return requests.filter((r) => inScope(r, scope)).map(copy);
  },

  async getRequest(id: string, scope: Scope): Promise<ReplacementRequest | null> {
    await wait();
    const request = requests.find((r) => r.id === id);
    return request && inScope(request, scope) ? copy(request) : null;
  },

  /** Everyone in the shift's group except the person who dropped it, with whether they can be asked. */
  async getCandidates(requestId: string, scope: Scope): Promise<Candidate[]> {
    await wait();
    const request = findRequest(requestId, scope);
    return members
      .filter((m) => m.groupId === request.shift.groupId && m.id !== request.droppedById)
      .map((m) => {
        const conflict = busyTimes(m.id).find((b) => overlaps(b, request.shift)) ?? null;
        const offer = request.offers.find((o) => o.volunteerId === m.id);
        return {
          id: m.id,
          name: m.name,
          eligible: !conflict && !offer,
          conflict: conflict ? { startsAt: conflict.startsAt, endsAt: conflict.endsAt, roleName: conflict.roleName } : null,
          offerStatus: offer?.status ?? null,
        };
      });
  },

  async sendOffers(requestId: string, volunteerIds: string[], scope: Scope): Promise<ReplacementRequest> {
    await wait();
    const request = findRequest(requestId, scope);
    if (request.status !== 'open') throw new AppError('REPLACEMENT_NOT_OPEN');
    const now = new Date().toISOString();
    const added: ReplacementOffer[] = [];
    for (const id of volunteerIds) {
      const member = members.find((m) => m.id === id && m.groupId === request.shift.groupId);
      if (!member || member.id === request.droppedById) continue;
      if (request.offers.some((o) => o.volunteerId === id)) continue;
      if (busyTimes(id).some((b) => overlaps(b, request.shift))) throw new AppError('SHIFT_OVERLAP');
      const offer: ReplacementOffer = {
        id: uid('o'),
        requestId,
        volunteerId: id,
        volunteerName: member.name,
        status: 'sent',
        sentByName: ACTOR[scope],
        sentAt: now,
        respondedAt: null,
      };
      request.offers.push(offer);
      added.push(offer);
    }
    // Demo only: the first sample volunteer asked (not Maya, who answers on her own phone) accepts.
    const simulated = added.find((o) => o.volunteerId !== ME_ID);
    if (simulated) {
      setTimeout(() => {
        if (request.status !== 'open' || simulated.status !== 'sent') return;
        simulated.status = 'accepted';
        simulated.respondedAt = new Date().toISOString();
        request.status = 'held';
      }, SIMULATED_ACCEPT_MS);
    }
    return copy(request);
  },

  /**
   * Confirm the held volunteer. Stands in for the one transaction that marks the
   * dropper's assignment `replaced`, assigns the cover, closes other offers,
   * awards the cover points and writes audit_log.
   */
  async confirm(requestId: string, scope: Scope): Promise<ReplacementRequest> {
    await wait();
    const request = findRequest(requestId, scope);
    if (request.status === 'confirmed') return copy(request);
    const held = request.offers.find((o) => o.status === 'accepted');
    if (request.status !== 'held' || !held) throw new AppError('REPLACEMENT_NOT_OPEN');

    const now = new Date().toISOString();
    request.status = 'confirmed';
    request.confirmedByName = ACTOR[scope];
    request.confirmedAt = now;
    for (const offer of request.offers) {
      if (offer.status === 'sent') {
        offer.status = 'too_late';
        offer.respondedAt = now;
      }
    }
    if (request.droppedById === ME_ID) shiftChanges.markReplaced(request.shift.id);
    if (held.volunteerId === ME_ID) {
      const { id, roleName, venueName, groupName, leadName, startsAt, endsAt } = request.shift;
      shiftChanges.addAssigned({ id, roleName, venueName, groupName, leadName, startsAt, endsAt, onTimeBonus: 10 });
      awardPoints({
        reason: 'replacement_accepted',
        detail: `${request.shift.roleName} · ${request.shift.venueName}`,
        points: request.coverPoints,
        at: now,
      });
    }
    return copy(request);
  },
};
