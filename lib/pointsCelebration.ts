/**
 * Prototype-only presentation events sourced from append-only point awards.
 * This never changes the ledger or spends points. A pending celebration waits
 * until the volunteer visits their Points tab (rather than expiring by time).
 */
export type PointAwardEvent = {
  id: string;
  reason: string;
  points: number;
  milestone: number | null;
};

export type PointsCelebration = {
  id: string;
  points: number;
  milestone: number | null;
};

const MILESTONE_STEP = 50;
const pending: PointAwardEvent[] = [];
const taskListeners = new Set<(event: PointAwardEvent) => void>();

export function recordPointAward(
  award: Pick<PointAwardEvent, 'id' | 'reason' | 'points'>,
  previousBalance: number,
): void {
  if (award.points <= 0) return;
  const previousMilestone = Math.floor(previousBalance / MILESTONE_STEP);
  const newMilestone = Math.floor((previousBalance + award.points) / MILESTONE_STEP);
  const event: PointAwardEvent = {
    ...award,
    milestone: newMilestone > previousMilestone ? newMilestone * MILESTONE_STEP : null,
  };
  pending.push(event);
  if (award.reason === 'task_completed') taskListeners.forEach((listener) => listener(event));
}

export function subscribeTaskPointAwards(listener: (event: PointAwardEvent) => void): () => void {
  taskListeners.add(listener);
  return () => taskListeners.delete(listener);
}

/** Coalesce several verified awards into one celebration on the next Points visit. */
export function takePendingPointsCelebration(): PointsCelebration | null {
  if (pending.length === 0) return null;
  const awards = pending.splice(0);
  return {
    id: awards.map((award) => award.id).join(','),
    points: awards.reduce((total, award) => total + award.points, 0),
    milestone: awards.reduce<number | null>((highest, award) =>
      award.milestone === null ? highest : Math.max(highest ?? 0, award.milestone), null),
  };
}
