import { AppError } from '@/lib/errors';
import { recordPointAward } from '@/lib/pointsCelebration';
import { getScenario } from './scenario';

/**
 * TEMPORARY (DS-03): sample data standing in for Supabase until the BE tasks land.
 * The hooks in lib/queries/ are the only callers, so FE-03/FE-04 replace this file
 * with supabase-js calls and the screens don't change.
 *
 * Demo inputs for the error states:
 * - sign-in code `000000`  → CODE_INVALID
 * - event code `EXPIRED`   → INVITE_EXPIRED
 * - event code `WRONG`     → INVITE_NOT_FOUND
 * - venue code other than `246810` at check-in → CHECKIN_WRONG_VENUE
 * Any other 6-digit code or event code succeeds.
 */

export type Shift = {
  id: string;
  startsAt: string;
  endsAt: string;
  roleName: string;
  venueName: string;
  groupName: string;
  leadName: string;
  /** Points for checking in on time. Placeholder until PM-03 sets point values. */
  onTimeBonus: number;
  /** The volunteer tapped "Can't make it" and the lead is finding cover (assignment status `dropped`). */
  dropped: boolean;
};

export type Me = { firstName: string };
export type Points = { balance: number; onTimeStreak: number };
export type Group = { name: string; leadName: string; venueName: string };
export type Alert = { emoji: string; title: string; subtitle?: string };
export type RequestedRole = 'volunteer' | 'lead' | 'manager';
export type DropReason = 'sick' | 'travel' | 'family' | 'other';
export type TaskPriority = 'high' | 'normal';
export type Task = {
  id: string;
  title: string;
  description: string;
  dueAt: string;
  priority: TaskPriority;
  instructions: string[];
  /** Points awarded on completion, from points_rules. Placeholder until PM-03 sets values. */
  points: number;
  completed: boolean;
};
export type PointsReason =
  | 'shift_completed'
  | 'on_time'
  | 'task_completed'
  | 'replacement_accepted'
  | 'incident_confirmed'
  | 'manual_adjustment';
export type PointsEntry = { id: string; reason: PointsReason; detail: string; points: number; at: string };
export type CheckIn = { shiftId: string; checkedInAt: string; checkedOutAt: string | null };

const DELAY_MS = 450;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

const group: Group = { name: 'Group B · Gate crew', leadName: 'Chelsea Lee', venueName: 'Rose Bowl' };

/** Shifts are built relative to today so the sample always has a "today". */
function sampleShifts(): Shift[] {
  const at = (dayOffset: number, hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const base = { venueName: group.venueName, groupName: group.name, leadName: group.leadName, onTimeBonus: 10, dropped: false };
  const shifts: Shift[] = [
    { id: 's1', startsAt: at(0, 9), endsAt: at(0, 13), roleName: 'Gate greeter', ...base },
    { id: 's2', startsAt: at(1, 14), endsAt: at(1, 18), roleName: 'Wayfinding', ...base },
    { id: 's3', startsAt: at(3, 8), endsAt: at(3, 12), roleName: 'Gate greeter', ...base },
  ];
  return getScenario().noShiftToday ? shifts.filter((s) => s.id !== 's1') : shifts;
}

/** Shift ids Maya dropped (finding cover) and ones a replacement took over (assignment `replaced`). */
const droppedShiftIds = new Set<string>();
const replacedShiftIds = new Set<string>();
/** Shifts added to Maya's schedule: covers a lead confirmed, or new shifts a lead/manager assigned her. */
const assignedShifts: Shift[] = [];

/** Maya's current assignments. Sync so the replacement sample can check overlaps. */
export function currentShifts(): Shift[] {
  return [...sampleShifts(), ...assignedShifts]
    .filter((s) => !replacedShiftIds.has(s.id))
    .map((s) => ({ ...s, dropped: droppedShiftIds.has(s.id) }));
}

/** Used by lib/mock/replacements.ts, standing in for what the confirm transaction does. */
export const shiftChanges = {
  markDropped: (shiftId: string) => droppedShiftIds.add(shiftId),
  markReplaced: (shiftId: string) => {
    droppedShiftIds.delete(shiftId);
    replacedShiftIds.add(shiftId);
  },
  addAssigned: (shift: Omit<Shift, 'dropped'>) => assignedShifts.push({ ...shift, dropped: false }),
};

/** ISO time today (or `dayOffset` days away) at `hour`:`minute`, so the sample always lines up with "now". */
function todayAt(hour: number, minute = 0, dayOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Mutable so the task list and task details agree after a tick. Reset on app reload. */
const tasks: Task[] = [
  {
    id: 't1',
    title: 'Prepare welcome kits',
    description: 'Set out the volunteer welcome kits at the information table.',
    dueAt: todayAt(8),
    priority: 'high',
    instructions: [
      'Collect the welcome kits from the supply room.',
      'Set one kit at each check-in place.',
      'Let your lead know when the table is ready.',
    ],
    points: 10,
    completed: false,
  },
  {
    id: 't2',
    title: 'Restock water station',
    description: 'Check the water table and refill supplies for the next group.',
    dueAt: todayAt(10, 30),
    priority: 'normal',
    instructions: [
      'Check the water and cup supplies.',
      'Bring refill supplies from the marked storage area.',
      'Tell your lead if anything is running low.',
    ],
    points: 10,
    completed: false,
  },
  {
    id: 't3',
    title: 'Check wayfinding signs',
    description: 'Walk the marked route and make sure signs are visible.',
    dueAt: todayAt(12),
    priority: 'normal',
    instructions: [
      'Walk the route shown by your lead.',
      'Make sure each sign is visible and upright.',
      'Report missing or damaged signs to your lead.',
    ],
    points: 10,
    completed: false,
  },
];

/** Balance = sum of this list, like point_ledger. Values are placeholders until PM-03. */
const pointsHistory: PointsEntry[] = [
  { id: 'p1', reason: 'shift_completed', detail: 'Gate greeter · Rose Bowl', points: 50, at: todayAt(13, 0, -2) },
  { id: 'p2', reason: 'on_time', detail: 'Gate greeter · Rose Bowl', points: 10, at: todayAt(9, 0, -2) },
  { id: 'p3', reason: 'replacement_accepted', detail: 'Wayfinding · Rose Bowl', points: 30, at: todayAt(16, 0, -3) },
  { id: 'p4', reason: 'task_completed', detail: 'Restock water station', points: 10, at: todayAt(11, 0, -2) },
  { id: 'p5', reason: 'task_completed', detail: 'Prepare welcome kits', points: 10, at: todayAt(8, 0, -2) },
  { id: 'p6', reason: 'incident_confirmed', detail: 'Spill near Gate A', points: 10, at: todayAt(10, 0, -2) },
];
/** Award each completed task once; undoing a tick never removes earned points. */
const awardedTaskIds = new Set<string>();

/** The venue's printed 6-digit short_code for the sample. */
const VENUE_SHORT_CODE = '246810';
const checkIns = new Map<string, CheckIn>();

/** For the manager-side samples: Maya's real check-in, tasks and balance. */
export const volunteerSnapshot = {
  checkIn: (shiftId: string): CheckIn | null => checkIns.get(shiftId) ?? null,
  tasks: (): Task[] => tasks.map((t) => ({ ...t, instructions: [...t.instructions] })),
  balance: (): number => pointsHistory.reduce((sum, e) => sum + e.points, 0),
};

/** Lead/manager task edits that reach Maya's My Tasks (lib/mock/manage.ts). */
export const taskChanges = {
  add: (task: Task) => tasks.push({ ...task }),
  update: (id: string, fields: Partial<Omit<Task, 'id'>>) => {
    const task = tasks.find((t) => t.id === id);
    if (task) Object.assign(task, fields);
  },
};

/** Append-only, like point_ledger: the database trigger adds a row, never edits one. */
export function awardPoints(entry: Omit<PointsEntry, 'id'>): void {
  const before = pointsHistory.reduce((sum, item) => sum + item.points, 0);
  const id = `p${pointsHistory.length + 1}`;
  pointsHistory.push({ ...entry, id });
  recordPointAward({ id, reason: entry.reason, points: entry.points }, before);
}
/** Last request_id per task, so a retried tick is ignored like the server will. */
const taskRequests = new Map<string, string>();

export const mockApi = {
  async sendCode(_email: string): Promise<void> {
    await wait();
  },
  async verifyCode(_email: string, code: string): Promise<void> {
    await wait();
    if (code === '000000') throw new AppError('CODE_INVALID');
  },
  async confirmAge(): Promise<void> {
    await wait();
  },
  async joinEvent(code: string): Promise<void> {
    await wait();
    const c = code.trim().toUpperCase();
    if (c === 'EXPIRED') throw new AppError('INVITE_EXPIRED');
    if (c === 'WRONG') throw new AppError('INVITE_NOT_FOUND');
  },
  async requestRole(_role: RequestedRole): Promise<void> {
    await wait();
  },
  async getMyGroup(): Promise<Group> {
    await wait();
    return group;
  },
  async getMe(): Promise<Me> {
    await wait();
    return { firstName: 'Jenaba' };
  },
  async getPoints(): Promise<Points> {
    await wait();
    return { balance: pointsHistory.reduce((sum, e) => sum + e.points, 0), onTimeStreak: 3 };
  },
  async getAlert(): Promise<Alert | null> {
    await wait();
    return { emoji: '📣', title: 'Gates open 30 min early', subtitle: 'From your manager' };
  },
  async getMyShifts(): Promise<Shift[]> {
    await wait();
    return currentShifts();
  },
  async getShift(id: string): Promise<Shift | null> {
    await wait();
    return currentShifts().find((s) => s.id === id) ?? null;
  },
  async getMyTasks(): Promise<Task[]> {
    await wait();
    return tasks.map((t) => ({ ...t }));
  },
  async getTask(id: string): Promise<Task | null> {
    await wait();
    const task = tasks.find((t) => t.id === id);
    return task ? { ...task } : null;
  },
  async setTaskCompleted(id: string, completed: boolean, requestId: string): Promise<void> {
    await wait();
    if (taskRequests.get(id) === requestId) return;
    taskRequests.set(id, requestId);
    const task = tasks.find((t) => t.id === id);
    if (task) {
      const newlyCompleted = completed && !task.completed && !awardedTaskIds.has(id);
      task.completed = completed;
      if (newlyCompleted) {
        awardedTaskIds.add(id);
        awardPoints({ reason: 'task_completed', detail: task.title, points: task.points, at: new Date().toISOString() });
      }
    }
  },
  async getPointsHistory(): Promise<PointsEntry[]> {
    await wait();
    return [...pointsHistory];
  },
  async getCheckIn(shiftId: string): Promise<CheckIn | null> {
    await wait();
    return checkIns.get(shiftId) ?? null;
  },
  /** Scanning twice returns the existing check-in (AGENTS.md). */
  async checkIn(shiftId: string, code: string): Promise<CheckIn> {
    await wait();
    if (code !== VENUE_SHORT_CODE) throw new AppError('CHECKIN_WRONG_VENUE');
    const existing = checkIns.get(shiftId);
    if (existing) return existing;
    const created: CheckIn = { shiftId, checkedInAt: new Date().toISOString(), checkedOutAt: null };
    checkIns.set(shiftId, created);
    return created;
  },
  async checkOut(shiftId: string): Promise<CheckIn> {
    await wait();
    const existing = checkIns.get(shiftId);
    if (!existing) throw new AppError('NOT_YOUR_SHIFT');
    const updated = { ...existing, checkedOutAt: existing.checkedOutAt ?? new Date().toISOString() };
    checkIns.set(shiftId, updated);
    return updated;
  },
};
