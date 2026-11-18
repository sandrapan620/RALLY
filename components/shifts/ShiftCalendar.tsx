import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ShiftCard } from '@/components/shifts/ShiftCard';
import { AppText, DayStrip, EmptyState, IconButton } from '@/components/ui';
import { dayKey, formatDayShort, formatMonthYear, formatTimeRange, startOfWeek, weekDays } from '@/lib/format';
import type { Shift } from '@/lib/mock/api';
import { strings } from '@/lib/strings';

const s = strings.home;

type ShiftCalendarProps = {
  /** All of the volunteer's shifts, sorted by start time. */
  shifts: Shift[];
};

/**
 * Home's shift calendar: the month as its header, a Monday–Sunday week strip
 * with arrows to move between weeks, then the selected day's shifts. Opens on
 * today. Grows to fill the screen so an empty day is centered in the space left.
 */
export function ShiftCalendar({ shifts }: ShiftCalendarProps) {
  const todayKey = dayKey(new Date());
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selected, setSelected] = useState(todayKey);

  const days = useMemo(() => {
    const withShifts = new Set(shifts.map((shift) => dayKey(shift.startsAt)));
    return weekDays(weekStart, withShifts);
  }, [shifts, weekStart]);

  const moveWeek = (weeks: number) => {
    const next = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + weeks * 7);
    setWeekStart(next);
    // Land on today when returning to this week, otherwise on that week's Monday.
    const nextDays = weekDays(next, new Set());
    setSelected(nextDays.some((d) => d.key === todayKey) ? todayKey : nextDays[0].key);
  };

  const dayShifts = shifts.filter((shift) => dayKey(shift.startsAt) === selected);
  const nextShift = shifts.find((shift) => dayKey(shift.startsAt) > selected);

  return (
    <View className="flex-1 gap-3">
      <View className="flex-row items-center justify-between">
        <AppText variant="title2" accessibilityRole="header">
          {formatMonthYear(weekStart)}
        </AppText>
        <View className="flex-row gap-2">
          <IconButton
            icon={<AppText variant="headline">‹</AppText>}
            onPress={() => moveWeek(-1)}
            accessibilityLabel={s.previousWeek}
          />
          <IconButton
            icon={<AppText variant="headline">›</AppText>}
            onPress={() => moveWeek(1)}
            accessibilityLabel={s.nextWeek}
          />
        </View>
      </View>

      <DayStrip days={days} selectedKey={selected} onSelect={setSelected} />

      {dayShifts.length > 0 ? (
        <View className="gap-3">
          {dayShifts.map((shift) => (
            <ShiftCard key={shift.id} shift={shift} />
          ))}
        </View>
      ) : (
        <EmptyState
          title={s.noShiftDay}
          body={
            nextShift
              ? s.next(`${formatDayShort(nextShift.startsAt)}, ${formatTimeRange(nextShift.startsAt, nextShift.endsAt)}`)
              : undefined
          }
        />
      )}
    </View>
  );
}
