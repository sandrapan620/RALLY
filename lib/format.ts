import type { DayStripItem } from '@/components/ui';

import { strings } from './strings';

/**
 * Date and time formatting for shifts.
 * TODO(FE-04): format in the event's `timezone` (AGENTS.md) once events come from Supabase.
 * Until then the device timezone is used, which matches the seeded interview venue.
 */

const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const dayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const dueDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
const monthYear = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });

/** Local calendar day as `YYYY-MM-DD`, used as a stable key. */
export function dayKey(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function isToday(iso: string): boolean {
  return dayKey(iso) === dayKey(new Date());
}

export function isYesterday(iso: string): boolean {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(iso) === dayKey(d);
}

export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} – ${formatTime(endIso)}`;
}

/** "Thu, Nov 13" */
export function formatDayShort(iso: string): string {
  return dayShort.format(new Date(iso));
}

/** "Thursday, November 13" */
export function formatDayLong(iso: string): string {
  return dayLong.format(new Date(iso));
}

/** "Wednesday, Dec 2", for the task due-date picker. */
export function formatDueDay(iso: string): string {
  return dueDay.format(new Date(iso));
}

/** Monday of the week containing `date`, at local midnight. */
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const sinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - sinceMonday);
  return d;
}

/** "November 18, 2026" */
export function formatFullDate(date: Date): string {
  return fullDate.format(date);
}

/** "November 2026" */
export function formatMonthYear(date: Date): string {
  return monthYear.format(date);
}

/** Monday–Sunday of the week starting at `monday`, for the Home calendar's DayStrip. */
export function weekDays(monday: Date, shiftDays: Set<string>): DayStripItem[] {
  return strings.ui.weekdayLetters.map((letter, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = dayKey(d);
    return {
      key,
      weekday: letter,
      day: String(d.getDate()),
      a11yDate: dayLong.format(d),
      hasShift: shiftDays.has(key),
    };
  });
}

/**
 * The month containing `date` as Monday-first weeks for a month grid.
 * Days outside the month are null so the grid keeps its columns.
 */
export function monthWeeks(date: Date, markedDays: Set<string>): (DayStripItem | null)[][] {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells: (DayStripItem | null)[] = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(date.getFullYear(), date.getMonth(), day);
    const key = dayKey(d);
    cells.push({
      key,
      weekday: strings.ui.weekdayLetters[(d.getDay() + 6) % 7],
      day: String(day),
      a11yDate: dayLong.format(d),
      hasShift: markedDays.has(key),
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** Inbox / message timestamp: the time today, otherwise the short date. */
export function formatMessageTime(iso: string): string {
  return isToday(iso) ? formatTime(iso) : formatDayShort(iso);
}

/** "Just now", "4 min ago", "2 hr ago", then the short date and time. For incident queues and timelines. */
export function formatTimeAgo(iso: string, now: Date = new Date()): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return strings.time.justNow;
  if (minutes < 60) return strings.time.minutesAgo(minutes);
  if (minutes < 12 * 60) return strings.time.hoursAgo(Math.floor(minutes / 60));
  return `${formatDayShort(iso)}, ${formatTime(iso)}`;
}

/** The next `count` days starting today, for picking a shift or due day. */
export function nextDays(count: number, marked: Set<string> = new Set()): DayStripItem[] {
  const today = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const key = dayKey(d);
    return {
      key,
      weekday: strings.ui.weekdayLetters[(d.getDay() + 6) % 7],
      day: String(d.getDate()),
      a11yDate: dayLong.format(d),
      hasShift: marked.has(key),
    };
  });
}

/** Minutes since local midnight, e.g. 9:30 → 570. */
export function minutesOfDay(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

/** ISO time for a `YYYY-MM-DD` day key plus minutes since midnight (local). */
export function atDayMinutes(key: string, minutes: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60).toISOString();
}

/** "9:30 AM" for minutes since midnight. */
export function formatMinutes(minutes: number): string {
  return time.format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
}
