import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Card, DayStrip, IconButton, SegmentedControl } from '@/components/ui';
import { dayKey, formatMonthYear, monthWeeks, startOfWeek, weekDays } from '@/lib/format';
import type { EventDay } from '@/lib/mock/dashboard';
import { strings } from '@/lib/strings';
import { MonthGrid } from './MonthGrid';

const s = strings.dashboard.calendar;

type CalendarMode = 'week' | 'month';

type EventCalendarCardProps = {
  eventDays: EventDay[];
  /** Selected day as `YYYY-MM-DD`; the screen shows its event under the title. */
  selected: string;
  onSelect: (key: string) => void;
};

/** Parse a `YYYY-MM-DD` key as local midnight. */
const fromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Manager Dashboard calendar: week or month view, arrows to page through, and
 * a dot on each match day. Paging lands on today when it's in view, otherwise
 * on the first day shown.
 */
export function EventCalendarCard({ eventDays, selected, onSelect }: EventCalendarCardProps) {
  const [mode, setMode] = useState<CalendarMode>('week');
  const [cursor, setCursor] = useState(() => fromKey(selected));
  const marked = new Set(eventDays.map((e) => e.date));
  const todayKey = dayKey(new Date());

  const week = weekDays(startOfWeek(cursor), marked);
  const month = monthWeeks(cursor, marked);

  const page = (step: number) => {
    const next =
      mode === 'week'
        ? new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + step * 7)
        : new Date(cursor.getFullYear(), cursor.getMonth() + step, 1);
    setCursor(next);
    const keys =
      mode === 'week'
        ? weekDays(startOfWeek(next), marked).map((d) => d.key)
        : monthWeeks(next, marked).flat().flatMap((d) => (d ? [d.key] : []));
    onSelect(keys.includes(todayKey) ? todayKey : keys[0]);
  };

  const changeMode = (next: CalendarMode) => {
    setMode(next);
    setCursor(fromKey(selected));
  };

  return (
    <Card className="gap-3">
      <SegmentedControl<CalendarMode>
        options={[
          { value: 'week', label: s.week },
          { value: 'month', label: s.month },
        ]}
        value={mode}
        onChange={changeMode}
      />
      <View className="flex-row items-center justify-between gap-3">
        <AppText variant="headline" accessibilityRole="header">
          {formatMonthYear(mode === 'week' ? startOfWeek(cursor) : cursor)}
        </AppText>
        <View className="flex-row gap-2">
          <IconButton
            icon={<AppText variant="headline">‹</AppText>}
            onPress={() => page(-1)}
            accessibilityLabel={s.previous[mode]}
          />
          <IconButton
            icon={<AppText variant="headline">›</AppText>}
            onPress={() => page(1)}
            accessibilityLabel={s.next[mode]}
          />
        </View>
      </View>
      {mode === 'week' ? (
        <DayStrip days={week} selectedKey={selected} onSelect={onSelect} />
      ) : (
        <MonthGrid weeks={month} selectedKey={selected} onSelect={onSelect} />
      )}
    </Card>
  );
}
