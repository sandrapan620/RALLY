import { AppError } from '@/lib/errors';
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
};

export type Me = { firstName: string };
export type Points = { balance: number; onTimeStreak: number };
export type Group = { name: string; leadName: string; venueName: string };
export type Alert = { emoji: string; title: string; subtitle?: string };
export type RequestedRole = 'volunteer' | 'lead' | 'manager';
export type DropReason = 'sick' | 'travel' | 'family' | 'other';

const DELAY_MS = 450;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

const group: Group = { name: 'Group B · Gate crew', leadName: 'Jordan Lee', venueName: 'Rose Bowl' };

/** Shifts are built relative to today so the sample always has a "today". */
function sampleShifts(): Shift[] {
  const at = (dayOffset: number, hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const base = { venueName: group.venueName, groupName: group.name, leadName: group.leadName, onTimeBonus: 10 };
  const shifts: Shift[] = [
    { id: 's1', startsAt: at(0, 9), endsAt: at(0, 13), roleName: 'Gate greeter', ...base },
    { id: 's2', startsAt: at(1, 14), endsAt: at(1, 18), roleName: 'Wayfinding', ...base },
    { id: 's3', startsAt: at(3, 8), endsAt: at(3, 12), roleName: 'Gate greeter', ...base },
  ];
  return getScenario().noShiftToday ? shifts.filter((s) => s.id !== 's1') : shifts;
}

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
    return { firstName: 'Maya' };
  },
  async getPoints(): Promise<Points> {
    await wait();
    return { balance: 120, onTimeStreak: 3 };
  },
  async getAlert(): Promise<Alert | null> {
    await wait();
    return { emoji: '📣', title: 'Gates open 30 min early', subtitle: 'From your manager' };
  },
  async getMyShifts(): Promise<Shift[]> {
    await wait();
    return sampleShifts();
  },
  async getShift(id: string): Promise<Shift | null> {
    await wait();
    return sampleShifts().find((s) => s.id === id) ?? null;
  },
  async dropShift(_shiftId: string, _reason: DropReason): Promise<void> {
    await wait();
  },
};
