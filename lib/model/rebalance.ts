/**
 * Day-of rebalance (demo model, pure). It runs at the T−15 check-in, once we
 * know who actually showed up.
 *
 * Two-stage framing (adaptive optimization):
 * - Here and now (before the event): volunteers are matched to the team they
 *   chose. That plan can't wait for attendance.
 * - Wait and see (at check-in): move checked-in people who have slack to
 *   critical posts that are short, and defer flex tasks first.
 *
 * Fairness: people who are free (spare) go first, so no task is deferred while
 * someone stands idle. Within that, rank by preference fit and flex opt-in,
 * with ties going to whoever has been moved least. Reliability is never used.
 * Nobody is taken off a critical post.
 */

export type Priority = 'critical' | 'flex';
export type Team = { id: string; name: string; leadName: string };
export type Station = { id: string; teamId: string; name: string; priority: Priority; posts: number };
export type Volunteer = {
  id: string;
  name: string;
  teamId: string;
  /** Teams they'd like, first choice first. */
  prefs: string[];
  /** Said "happy to help another team" when they signed up. */
  flexOptIn: boolean;
  movesThisMonth: number;
  checkedIn: boolean;
};

export type MoveReason =
  | { kind: 'prefers'; teamId: string }
  | { kind: 'spare'; teamId: string; count: number }
  | { kind: 'flex' }
  | { kind: 'firstMove' };

export type Move = {
  id: string;
  volunteerId: string;
  name: string;
  fromTeamId: string;
  toTeamId: string;
  toStationId: string;
  /** The flex station they leave, which is deferred. Null if they were spare. */
  defersStationId: string | null;
  reasons: MoveReason[];
};

export type RebalanceResult = {
  signedUp: number;
  checkedIn: number;
  /** Uncovered critical task-hours if nobody moves. */
  staticHours: number;
  /** Uncovered critical task-hours after the moves. */
  adaptiveHours: number;
  /** Uncovered critical task-hours if we had known who would show. */
  foresightHours: number;
  /** Share of the static → foresight gap that the rebalance closes (0–1). */
  gapClosed: number;
  criticalPosts: number;
  /** Critical posts staffed if nobody moves. */
  criticalFilledBefore: number;
  /** Critical posts staffed after the moves. */
  criticalFilledAfter: number;
  moves: Move[];
  deferred: { stationId: string; posts: number }[];
};

export const SHIFT_HOURS = 4;
/** Time lost walking to the new post after check-in. */
export const MOVE_LOSS_HOURS = 0.5;

const W_PREF = 0.7;
const W_FLEX = 0.3;

function prefFit(v: Volunteer, teamId: string): number {
  if (v.prefs[0] === teamId) return 1;
  if (v.prefs[1] === teamId) return 0.7;
  return 0.2;
}

export function rebalance(stations: Station[], volunteers: Volunteer[]): RebalanceResult {
  // Static plan: everyone works their own team. Fill critical posts first, then flex; the rest are spare.
  const postOf = new Map<string, string | null>();
  const filled = new Map<string, number>(stations.map((s) => [s.id, 0]));
  const byPriority = [...stations].sort((a, b) => Number(a.priority === 'flex') - Number(b.priority === 'flex'));

  for (const v of volunteers.filter((x) => x.checkedIn)) {
    const open = byPriority.find((s) => s.teamId === v.teamId && (filled.get(s.id) ?? 0) < s.posts);
    postOf.set(v.id, open?.id ?? null);
    if (open) filled.set(open.id, (filled.get(open.id) ?? 0) + 1);
  }

  const critical = stations.filter((s) => s.priority === 'critical');
  const gapOf = (s: Station) => s.posts - (filled.get(s.id) ?? 0);
  const staticGap = critical.reduce((sum, s) => sum + gapOf(s), 0);
  const checkedIn = volunteers.filter((v) => v.checkedIn).length;
  const criticalPosts = critical.reduce((sum, s) => sum + s.posts, 0);

  const spareAtStart = new Map<string, number>();
  for (const v of volunteers) {
    if (v.checkedIn && postOf.get(v.id) === null) spareAtStart.set(v.teamId, (spareAtStart.get(v.teamId) ?? 0) + 1);
  }

  // Wait and see: cover each short critical post with the best-fitting person who has slack.
  const stationById = new Map(stations.map((s) => [s.id, s]));
  const moved = new Set<string>();
  const moves: Move[] = [];
  const deferred = new Map<string, number>();
  let unfilled = 0;

  for (const target of critical) {
    while (gapOf(target) > 0) {
      const candidates = volunteers.filter((v) => {
        if (!v.checkedIn || moved.has(v.id) || v.teamId === target.teamId) return false;
        const post = postOf.get(v.id);
        return post === null || stationById.get(post ?? '')?.priority === 'flex';
      });
      if (candidates.length === 0) {
        unfilled += gapOf(target);
        break;
      }
      const spare = (v: Volunteer) => Number(postOf.get(v.id) === null);
      const score = (v: Volunteer) => W_PREF * prefFit(v, target.teamId) + W_FLEX * Number(v.flexOptIn);
      const best = [...candidates].sort(
        (a, b) =>
          spare(b) - spare(a) ||
          score(b) - score(a) ||
          a.movesThisMonth - b.movesThisMonth ||
          a.id.localeCompare(b.id),
      )[0];

      const from = postOf.get(best.id) ?? null;
      if (from) {
        filled.set(from, (filled.get(from) ?? 0) - 1);
        deferred.set(from, (deferred.get(from) ?? 0) + 1);
      }
      filled.set(target.id, (filled.get(target.id) ?? 0) + 1);
      postOf.set(best.id, target.id);
      moved.add(best.id);

      const reasons: MoveReason[] = [];
      if (prefFit(best, target.teamId) >= 0.7) reasons.push({ kind: 'prefers', teamId: target.teamId });
      if (from === null) reasons.push({ kind: 'spare', teamId: best.teamId, count: spareAtStart.get(best.teamId) ?? 0 });
      if (best.flexOptIn) reasons.push({ kind: 'flex' });
      if (best.movesThisMonth === 0) reasons.push({ kind: 'firstMove' });

      moves.push({
        id: `mv-${best.id}`,
        volunteerId: best.id,
        name: best.name,
        fromTeamId: best.teamId,
        toTeamId: target.teamId,
        toStationId: target.id,
        defersStationId: from,
        reasons,
      });
    }
  }

  const staticHours = staticGap * SHIFT_HOURS;
  const adaptiveHours = unfilled * SHIFT_HOURS + moves.length * MOVE_LOSS_HOURS;
  const foresightHours = Math.max(0, criticalPosts - checkedIn) * SHIFT_HOURS;
  const gap = staticHours - foresightHours;

  return {
    signedUp: volunteers.length,
    checkedIn,
    staticHours,
    adaptiveHours,
    foresightHours,
    gapClosed: gap > 0 ? (staticHours - adaptiveHours) / gap : 1,
    criticalPosts,
    criticalFilledBefore: criticalPosts - staticGap,
    criticalFilledAfter: criticalPosts - unfilled,
    moves,
    deferred: [...deferred].map(([stationId, posts]) => ({ stationId, posts })),
  };
}
