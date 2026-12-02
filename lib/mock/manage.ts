import { AppError } from '@/lib/errors';
import { awardPoints, shiftChanges, taskChanges, volunteerSnapshot, type Task, type TaskPriority } from './api';
import { addGroupChannel } from './chat';

/**
 * TEMPORARY (lead/manager tools preview): groups, shifts, tasks, profiles and
 * point adjustments for the venue, standing in for Supabase until the BE tasks land.
 * Only lib/queries/manage.ts calls this. State is in memory and resets on reload.
 *
 * Rules mirrored from AGENTS.md (the server enforces them for real):
 * - a lead can only create/edit where group_id is their group (NOT_YOUR_GROUP)
 * - nobody can be on overlapping shifts (SHIFT_OVERLAP)
 * - creating a group creates its chat channel
 * - point adjustments need a reason and only ever add a ledger row
 * - every change here would also write audit_log
 * Anything assigned to Maya is pushed into the volunteer sample so her app shows it.
 */

export type Scope = 'lead' | 'manager';
export type Role = 'volunteer' | Scope;
export type Person = { id: string; name: string };
export type ManagedGroup = { id: string; name: string; leadId: string | null; memberIds: string[]; inviteCode: string };
export type ManagedShift = { id: string; groupId: string; roleName: string; startsAt: string; endsAt: string; assigneeIds: string[] };
export type ManagedTask = {
  id: string;
  groupId: string;
  title: string;
  instructions: string[];
  priority: TaskPriority;
  dueAt: string;
  /** Null = the whole group. */
  assigneeId: string | null;
  completed: boolean;
};
export type ShiftInput = Omit<ManagedShift, 'id'>;
export type TaskInput = Omit<ManagedTask, 'id' | 'completed'>;
export type PointsRow = { personId: string; name: string; groupName: string; balance: number };
export type Profile = {
  name: string;
  /** More than one role → Profile shows a role switcher (PRD 4.1). */
  roles: Role[];
  groupName: string | null;
  venueName: string;
  eventName: string;
};

export const ME_ID = 'me';
const LEAD_GROUP_ID = 'b';
const VENUE = 'Rose Bowl';

const DELAY_MS = 400;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

function at(dayOffset: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}
const fromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

let nextId = 1;
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${nextId++}`;

const people: Person[] = [
  { id: ME_ID, name: 'Jenaba Sow' },
  { id: 'jordan', name: 'Chelsea Lee' },
  { id: 'ari', name: 'Ari Patel' },
  { id: 'lena', name: 'Lena Ortiz' },
  { id: 'marcus', name: 'Marcus Chen' },
  { id: 'dev', name: 'Dev Kapoor' },
  { id: 'sofia', name: 'Sofia Lopez' },
  { id: 'casey', name: 'Casey Morgan' },
  { id: 'priya', name: 'Jingwen Sun' },
  { id: 'tom', name: 'Tom Brooks' },
  { id: 'kim', name: 'Kim Nguyen' },
  { id: 'morgan', name: 'Morgan Ellis' },
  { id: 'rosa', name: 'Rosa Diaz' },
  { id: 'ben', name: 'Ben Clark' },
  { id: 'omar', name: 'Omar Haddad' },
];
const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? '';

const groups: ManagedGroup[] = [
  { id: 'a', name: 'Group A · Concessions', leadId: 'morgan', memberIds: ['morgan', 'rosa', 'ben', 'omar'], inviteCode: 'CONC28' },
  { id: 'b', name: 'Group B · Gate crew', leadId: 'jordan', memberIds: ['jordan', ME_ID, 'ari', 'lena', 'marcus', 'dev', 'sofia'], inviteCode: 'GATE28' },
  { id: 'c', name: 'Group C · Wayfinding', leadId: 'casey', memberIds: ['casey', 'priya', 'tom', 'kim'], inviteCode: 'WAYF28' },
];
const groupOf = (id: string) => groups.find((g) => g.id === id);

const shifts: ManagedShift[] = [
  { id: 's1', groupId: 'b', roleName: 'Gate greeter', startsAt: at(0, 9), endsAt: at(0, 13), assigneeIds: [ME_ID, 'ari'] },
  { id: 'm1', groupId: 'b', roleName: 'Bag check', startsAt: at(0, 14), endsAt: at(0, 18), assigneeIds: ['ari', 'dev', 'sofia'] },
  { id: 's2', groupId: 'b', roleName: 'Wayfinding', startsAt: at(1, 14), endsAt: at(1, 18), assigneeIds: [ME_ID] },
  { id: 's3', groupId: 'b', roleName: 'Gate greeter', startsAt: at(3, 8), endsAt: at(3, 12), assigneeIds: [ME_ID, 'lena'] },
  { id: 'm2', groupId: 'c', roleName: 'Wayfinding', startsAt: at(0, 10), endsAt: at(0, 14), assigneeIds: ['priya', 'tom'] },
  { id: 'm3', groupId: 'c', roleName: 'Wayfinding', startsAt: at(1, 9), endsAt: at(1, 13), assigneeIds: ['kim'] },
  { id: 'm4', groupId: 'a', roleName: 'Concessions', startsAt: at(0, 11), endsAt: at(0, 15), assigneeIds: ['rosa', 'omar'] },
  { id: 'm5', groupId: 'a', roleName: 'Concessions', startsAt: at(2, 16), endsAt: at(2, 20), assigneeIds: ['ben'] },
];

/** Tasks for other groups and people. Maya's own tasks live in the volunteer sample and are merged in. */
const tasks: ManagedTask[] = [
  { id: 'mt1', groupId: 'b', title: 'Radio check', instructions: ['Test your radio with your lead.'], priority: 'normal', dueAt: fromNow(-180), assigneeId: null, completed: true },
  { id: 'mt2', groupId: 'c', title: 'Hand out maps', instructions: ['Pick up maps at the info desk.'], priority: 'high', dueAt: fromNow(-60), assigneeId: null, completed: false },
  { id: 'mt3', groupId: 'c', title: 'Check signs at Lot 4', instructions: ['Walk Lot 4 and fix fallen signs.'], priority: 'normal', dueAt: fromNow(-30), assigneeId: 'kim', completed: false },
  { id: 'mt4', groupId: 'c', title: 'Sweep route', instructions: ['Walk the route and clear litter.'], priority: 'normal', dueAt: fromNow(120), assigneeId: 'priya', completed: false },
  { id: 'mt5', groupId: 'a', title: 'Stock cups', instructions: ['Refill cups at every stand.'], priority: 'normal', dueAt: fromNow(-120), assigneeId: 'rosa', completed: true },
];

/** Other volunteers' balances. Maya's is her real ledger sum. */
const balances: Record<string, number> = {
  ari: 140, lena: 60, marcus: 90, dev: 110, sofia: 40, priya: 150, tom: 70, kim: 100, rosa: 80, ben: 30, omar: 120,
};

const profiles: Record<Role, Profile> = {
  volunteer: { name: 'Jenaba Sow', roles: ['volunteer'], groupName: 'Group B · Gate crew', venueName: VENUE, eventName: 'LA28' },
  lead: { name: 'Chelsea Lee', roles: ['volunteer', 'lead'], groupName: 'Group B · Gate crew', venueName: VENUE, eventName: 'LA28' },
  manager: { name: 'Sandra Pan', roles: ['manager'], groupName: null, venueName: VENUE, eventName: 'LA28' },
};

function assertGroup(groupId: string, scope: Scope): void {
  if (!groupOf(groupId)) throw new AppError('NOT_YOUR_GROUP');
  if (scope === 'lead' && groupId !== LEAD_GROUP_ID) throw new AppError('NOT_YOUR_GROUP');
}
const inScope = (groupId: string, scope: Scope) => scope === 'manager' || groupId === LEAD_GROUP_ID;

/** Maya's tasks from the volunteer sample, shown as Group B tasks assigned to her. */
function mayasTasks(): ManagedTask[] {
  return volunteerSnapshot.tasks().map((t) => ({
    id: t.id,
    groupId: LEAD_GROUP_ID,
    title: t.title,
    instructions: t.instructions,
    priority: t.priority,
    dueAt: t.dueAt,
    assigneeId: ME_ID,
    completed: t.completed,
  }));
}

const overlaps = (a: { startsAt: string; endsAt: string }, b: { startsAt: string; endsAt: string }) =>
  a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/** People in `input.assigneeIds` already on another shift at the same time. */
export function findConflicts(all: ManagedShift[], input: ShiftInput, editingId: string | null): string[] {
  return input.assigneeIds.filter((personId) =>
    all.some((s) => s.id !== editingId && s.assigneeIds.includes(personId) && overlaps(s, input)),
  );
}

function pushToMaya(task: ManagedTask): void {
  const forMaya = task.assigneeId === ME_ID || (task.assigneeId === null && task.groupId === LEAD_GROUP_ID);
  if (!forMaya) return;
  const asVolunteerTask: Task = {
    id: task.id,
    title: task.title,
    description: task.instructions[0] ?? task.title,
    dueAt: task.dueAt,
    priority: task.priority,
    instructions: task.instructions,
    points: 10,
    completed: false,
  };
  taskChanges.add(asVolunteerTask);
}

export const manageApi = {
  async getProfile(role: Role): Promise<Profile> {
    await wait();
    return { ...profiles[role] };
  },

  async getPeople(): Promise<Person[]> {
    await wait();
    return people.map((p) => ({ ...p }));
  },

  // ── Groups (M1) ────────────────────────────────────────────

  async getGroups(scope: Scope): Promise<ManagedGroup[]> {
    await wait();
    return groups.filter((g) => inScope(g.id, scope)).map((g) => ({ ...g, memberIds: [...g.memberIds] }));
  },

  async createGroup(name: string): Promise<ManagedGroup> {
    await wait();
    const trimmed = name.trim();
    if (!trimmed) throw new AppError('NAME_REQUIRED');
    const id = uid('g');
    // From the last word, so "Group D · Ushers" → USHE28.
    const word = trimmed.split(/[^a-z]+/i).filter(Boolean).at(-1) ?? 'GRP';
    const code = `${word.slice(0, 4).toUpperCase().padEnd(4, 'X')}28`;
    const group: ManagedGroup = { id, name: trimmed, leadId: null, memberIds: [], inviteCode: code };
    groups.push(group);
    addGroupChannel(`group-${id}`, trimmed);
    return { ...group };
  },

  /** Manager only. The lead must already be a member. */
  async setLead(groupId: string, personId: string): Promise<ManagedGroup> {
    await wait();
    const group = groupOf(groupId);
    if (!group || !group.memberIds.includes(personId)) throw new AppError('NOT_YOUR_GROUP');
    group.leadId = personId;
    return { ...group, memberIds: [...group.memberIds] };
  },

  // ── Shifts (M2) ────────────────────────────────────────────

  async getShifts(scope: Scope): Promise<ManagedShift[]> {
    await wait();
    return shifts.filter((s) => inScope(s.groupId, scope)).map((s) => ({ ...s, assigneeIds: [...s.assigneeIds] }));
  },

  /** Every shift at the venue, for the overlap check (people can be booked across groups). */
  async getAllShifts(): Promise<ManagedShift[]> {
    await wait();
    return shifts.map((s) => ({ ...s, assigneeIds: [...s.assigneeIds] }));
  },

  async saveShift(id: string | null, input: ShiftInput, scope: Scope): Promise<ManagedShift> {
    await wait();
    assertGroup(input.groupId, scope);
    if (!input.roleName.trim()) throw new AppError('NAME_REQUIRED');
    if (input.endsAt <= input.startsAt) throw new AppError('SHIFT_TIMES_INVALID');
    if (findConflicts(shifts, input, id).length > 0) throw new AppError('SHIFT_OVERLAP');

    const clean = { ...input, roleName: input.roleName.trim() };
    if (id) {
      const existing = shifts.find((s) => s.id === id);
      if (!existing) throw new AppError('NOT_YOUR_GROUP');
      assertGroup(existing.groupId, scope);
      Object.assign(existing, clean);
      return { ...existing, assigneeIds: [...existing.assigneeIds] };
    }
    const created: ManagedShift = { id: uid('ms'), ...clean };
    shifts.push(created);
    if (created.assigneeIds.includes(ME_ID)) {
      const group = groupOf(created.groupId);
      shiftChanges.addAssigned({
        id: created.id,
        roleName: created.roleName,
        venueName: VENUE,
        groupName: group?.name ?? '',
        leadName: group?.leadId ? nameOf(group.leadId) : '',
        startsAt: created.startsAt,
        endsAt: created.endsAt,
        onTimeBonus: 10,
      });
    }
    return { ...created };
  },

  // ── Tasks (M3–M4) ──────────────────────────────────────────

  async getTasks(scope: Scope): Promise<ManagedTask[]> {
    await wait();
    return [...mayasTasks(), ...tasks].filter((t) => inScope(t.groupId, scope)).map((t) => ({ ...t }));
  },

  async saveTask(id: string | null, input: TaskInput, scope: Scope): Promise<ManagedTask> {
    await wait();
    assertGroup(input.groupId, scope);
    if (!input.title.trim()) throw new AppError('NAME_REQUIRED');
    const clean = { ...input, title: input.title.trim(), instructions: input.instructions.map((l) => l.trim()).filter(Boolean) };

    if (id) {
      const mine = mayasTasks().find((t) => t.id === id);
      if (mine) {
        taskChanges.update(id, {
          title: clean.title,
          instructions: clean.instructions,
          description: clean.instructions[0] ?? clean.title,
          priority: clean.priority,
          dueAt: clean.dueAt,
        });
        return { ...mine, ...clean };
      }
      const existing = tasks.find((t) => t.id === id);
      if (!existing) throw new AppError('NOT_YOUR_GROUP');
      assertGroup(existing.groupId, scope);
      Object.assign(existing, clean);
      return { ...existing };
    }
    const created: ManagedTask = { id: uid('mt'), ...clean, completed: false };
    tasks.push(created);
    pushToMaya(created);
    return { ...created };
  },

  // ── Points (M10) ───────────────────────────────────────────

  async getPointsRows(): Promise<PointsRow[]> {
    await wait();
    return groups.flatMap((g) =>
      g.memberIds
        .filter((id) => id !== g.leadId)
        .map((id) => ({
          personId: id,
          name: nameOf(id),
          groupName: g.name,
          balance: id === ME_ID ? volunteerSnapshot.balance() : (balances[id] ?? 0),
        })),
    );
  },

  /** Adds a ledger row. Prototype: additions only (volunteers never see lost points). */
  async addPoints(personId: string, amount: number, reason: string): Promise<void> {
    await wait();
    if (!reason.trim()) throw new AppError('REASON_REQUIRED');
    if (!Number.isInteger(amount) || amount <= 0) throw new AppError('POINTS_INVALID');
    if (personId === ME_ID) {
      awardPoints({ reason: 'manual_adjustment', detail: reason.trim(), points: amount, at: new Date().toISOString() });
    } else {
      balances[personId] = (balances[personId] ?? 0) + amount;
    }
  },
};
