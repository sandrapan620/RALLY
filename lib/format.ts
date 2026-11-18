import type { DayStripItem } from '@/components/ui';

/**
 * Date and time formatting for shifts.
 * TODO(FE-04): format in the event's `timezone` (AGENTS.md) once events come from Supabase.
 * Until then the device timezone is used, which matches the seeded interview venue.
 */

const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const dayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const weekdayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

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

/** Seven days starting at `start`, for the schedule's DayStrip. */
export function weekDays(start: Date, shiftDays: Set<string>, count = 7): DayStripItem[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const key = dayKey(d);
    return {
      key,
      weekday: weekdayShort.format(d),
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
