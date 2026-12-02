import { currentShifts, volunteerSnapshot } from './api';

/**
 * TEMPORARY (manager dashboard preview): today's attendance and task progress
 * at the venue, standing in for views over shift_assignments, check_events and
 * task_assignments until the BE tasks land. Only lib/queries/dashboard.ts calls this.
 *
 * Times are relative to "now" so the dashboard always shows a realistic mix.
 * Maya's row uses her real check-in from the volunteer preview, and Group B's
 * progress includes her real tasks, so both sides of the demo agree.
 */

/** AGENTS.md: late 15 min after start; no-show if not checked in by shift end. */
const LATE_AFTER_MIN = 15;
/** Check-in opens 30 min before start. */
const DUE_WITHIN_MIN = 30;

export type AttendanceStatus = 'on_site' | 'done' | 'late' | 'no_show' | 'due' | 'later';

export type AttendanceRow = {
  id: string;
  name: string;
  roleName: string;
  groupName: string;
  startsAt: string;
  endsAt: string;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  status: AttendanceStatus;
  /** Checked in, but 15+ min after start. Managers see it; volunteers never do. */
  checkedInLate: boolean;
};

export type GroupProgress = {
  groupId: string;
  groupName: string;
  leadName: string;
  total: number;
  done: number;
  /** Not done and past due. Any overdue task puts the group "behind". */
  overdue: number;
};

const DELAY_MS = 400;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

const fromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

type Seed = {
  id: string;
  name: string;
  roleName: string;
  groupName: string;
  /** Minutes from now; negative = already started. */
  start: number;
  hours?: number;
  checkIn?: number;
  checkOut?: number;
};

const B = 'Group B · Gate crew';
const C = 'Group C · Wayfinding';
const A = 'Group A · Concessions';

const seeds: Seed[] = [
  { id: 'ari', name: 'Ari Patel', roleName: 'Gate greeter', groupName: B, start: -120, checkIn: -125 },
  { id: 'lena', name: 'Lena Ortiz', roleName: 'Gate greeter', groupName: B, start: -45 },
  { id: 'dev', name: 'Dev Kapoor', roleName: 'Bag check', groupName: B, start: -60, checkIn: -38 },
  { id: 'sofia', name: 'Sofia Lopez', roleName: 'Bag check', groupName: B, start: -30 },
  { id: 'priya', name: 'Jingwen Sun', roleName: 'Wayfinding', groupName: C, start: -90, checkIn: -95 },
  { id: 'kim', name: 'Kim Nguyen', roleName: 'Wayfinding', groupName: C, start: -300, hours: 4 },
  { id: 'tom', name: 'Tom Brooks', roleName: 'Wayfinding', groupName: C, start: -5 },
  { id: 'rosa', name: 'Rosa Diaz', roleName: 'Concessions', groupName: A, start: 20 },
  { id: 'ben', name: 'Ben Clark', roleName: 'Concessions', groupName: A, start: 150 },
  { id: 'omar', name: 'Omar Haddad', roleName: 'Concessions', groupName: A, start: -245, hours: 4, checkIn: -250, checkOut: -5 },
];

function statusOf(row: Omit<AttendanceRow, 'status' | 'checkedInLate'>, now: number): AttendanceStatus {
  const start = new Date(row.startsAt).getTime();
  const end = new Date(row.endsAt).getTime();
  if (row.checkedOutAt) return 'done';
  if (row.checkedInAt) return 'on_site';
  if (now >= end) return 'no_show';
  if (now >= start + LATE_AFTER_MIN * 60_000) return 'late';
  if (now >= start - DUE_WITHIN_MIN * 60_000) return 'due';
  return 'later';
}

function withStatus(row: Omit<AttendanceRow, 'status' | 'checkedInLate'>, now: number): AttendanceRow {
  const late =
    row.checkedInAt !== null &&
    new Date(row.checkedInAt).getTime() >= new Date(row.startsAt).getTime() + LATE_AFTER_MIN * 60_000;
  return { ...row, status: statusOf(row, now), checkedInLate: late };
}

/** Group B uses Maya's real tasks; the other groups are fixed relative to now. */
function groupTasks(): { groupId: string; groupName: string; leadName: string; tasks: { dueAt: string; completed: boolean }[] }[] {
  return [
    {
      groupId: 'b',
      groupName: B,
      leadName: 'Chelsea Lee',
      tasks: [
        ...volunteerSnapshot.tasks(),
        { dueAt: fromNow(-180), completed: true },
        { dueAt: fromNow(-90), completed: true },
      ],
    },
    {
      groupId: 'c',
      groupName: C,
      leadName: 'Casey Morgan',
      tasks: [
        { dueAt: fromNow(-150), completed: true },
        { dueAt: fromNow(-60), completed: false },
        { dueAt: fromNow(-30), completed: false },
        { dueAt: fromNow(45), completed: false },
        { dueAt: fromNow(120), completed: false },
      ],
    },
    {
      groupId: 'a',
      groupName: A,
      leadName: 'Morgan Ellis',
      tasks: [
        { dueAt: fromNow(-200), completed: true },
        { dueAt: fromNow(-120), completed: true },
        { dueAt: fromNow(-40), completed: true },
        { dueAt: fromNow(60), completed: true },
      ],
    },
  ];
}

export type EventType = 'soccerGroup' | 'soccerKnockout' | 'soccerQuarter' | 'soccerSemi' | 'soccerFinal';
export type EventDay = { date: string; type: EventType };

/** Match days at the venue over about six weeks, relative to today. */
const eventDayOffsets: [number, EventType][] = [
  [-17, 'soccerGroup'],
  [-14, 'soccerGroup'],
  [-10, 'soccerGroup'],
  [-7, 'soccerGroup'],
  [-3, 'soccerGroup'],
  [0, 'soccerGroup'],
  [3, 'soccerKnockout'],
  [7, 'soccerKnockout'],
  [10, 'soccerQuarter'],
  [14, 'soccerQuarter'],
  [21, 'soccerSemi'],
  [28, 'soccerFinal'],
];
export const dashboardApi = {
  async getEventDays(): Promise<EventDay[]> {
    await wait();
    const today = new Date();
    return eventDayOffsets.map(([offset, type]) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { date: key, type };
    });
  },

  async getAttendance(): Promise<AttendanceRow[]> {
    await wait();
    const now = Date.now();
    const rows = seeds.map((seed) =>
      withStatus(
        {
          id: seed.id,
          name: seed.name,
          roleName: seed.roleName,
          groupName: seed.groupName,
          startsAt: fromNow(seed.start),
          endsAt: fromNow(seed.start + (seed.hours ?? 4) * 60),
          checkedInAt: seed.checkIn !== undefined ? fromNow(seed.checkIn) : null,
          checkedOutAt: seed.checkOut !== undefined ? fromNow(seed.checkOut) : null,
        },
        now,
      ),
    );

    // Maya's shift today, if she has one and hasn't dropped it.
    const today = new Date().toDateString();
    const maya = currentShifts().find((s) => !s.dropped && new Date(s.startsAt).toDateString() === today);
    if (maya) {
      const checkIn = volunteerSnapshot.checkIn(maya.id);
      rows.push(
        withStatus(
          {
            id: 'me',
            name: 'Jenaba Sow',
            roleName: maya.roleName,
            groupName: maya.groupName,
            startsAt: maya.startsAt,
            endsAt: maya.endsAt,
            checkedInAt: checkIn?.checkedInAt ?? null,
            checkedOutAt: checkIn?.checkedOutAt ?? null,
          },
          now,
        ),
      );
    }
    return rows;
  },

  async getGroupProgress(): Promise<GroupProgress[]> {
    await wait();
    const now = new Date().toISOString();
    return groupTasks().map((g) => ({
      groupId: g.groupId,
      groupName: g.groupName,
      leadName: g.leadName,
      total: g.tasks.length,
      done: g.tasks.filter((t) => t.completed).length,
      overdue: g.tasks.filter((t) => !t.completed && t.dueAt < now).length,
    }));
  },
};
