import { useQuery } from '@tanstack/react-query';

import { dashboardApi, type AttendanceStatus, type GroupProgress } from '@/lib/mock/dashboard';

/**
 * Manager dashboard: today's attendance and task progress at the venue.
 * TODO(BE dashboard): read from Supabase views and subscribe with Realtime
 * instead of polling every 30 s.
 */

const POLL_MS = 30_000;

const attendanceOrder: Record<AttendanceStatus, number> = { no_show: 0, late: 1, due: 2, on_site: 3, later: 4, done: 5 };

/** Who needs attention first: no-shows, then late, then due now; earliest shift first within each. */
export function useAttendance() {
  return useQuery({
    queryKey: ['dashboard', 'attendance'],
    queryFn: () => dashboardApi.getAttendance(),
    select: (rows) =>
      [...rows].sort((a, b) => attendanceOrder[a.status] - attendanceOrder[b.status] || a.startsAt.localeCompare(b.startsAt)),
    refetchInterval: POLL_MS,
  });
}

/** Match days at the venue, for the Dashboard calendar. */
export function useEventDays() {
  return useQuery({ queryKey: ['dashboard', 'eventDays'], queryFn: () => dashboardApi.getEventDays(), staleTime: Infinity });
}

export function isBehind(group: GroupProgress): boolean {
  return group.overdue > 0;
}

/** PRD M7: groups behind schedule sorted to the top, then the least done. */
export function useGroupProgress() {
  return useQuery({
    queryKey: ['dashboard', 'progress'],
    queryFn: () => dashboardApi.getGroupProgress(),
    select: (groups) =>
      [...groups].sort(
        (a, b) => b.overdue - a.overdue || a.done / Math.max(a.total, 1) - b.done / Math.max(b.total, 1),
      ),
    refetchInterval: POLL_MS,
  });
}
