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

/** Inbox / message timestamp: the time today, otherwise the short date. */
export function formatMessageTime(iso: string): string {
  return isToday(iso) ? formatTime(iso) : formatDayShort(iso);
}
