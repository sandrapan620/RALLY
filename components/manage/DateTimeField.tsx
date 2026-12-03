import { Fragment, useState } from 'react';
import { View } from 'react-native';

import { MonthGrid } from '@/components/dashboard/MonthGrid';
import { AppText, IconButton, PressableScale } from '@/components/ui';
import { atDayMinutes, formatDueDay, formatMinutes, formatMonthYear, monthWeeks } from '@/lib/format';
import { strings } from '@/lib/strings';
import { FieldLabel } from './FieldLabel';
import { TimeWheel } from './TimeWheel';

const s = strings.manage;
const NO_MARKS = new Set<string>();
const DATE_PANEL = 'date';

export type DateTimeFieldTime = {
  /** Spoken with the value, e.g. "Start" → "Start, 9:00 AM". */
  label: string;
  /** Minutes since midnight. */
  minutes: number;
  onChange: (minutes: number) => void;
};

type DateTimeFieldProps = {
  label: string;
  /** `YYYY-MM-DD`. */
  day: string;
  onChangeDay: (key: string) => void;
  /** One time (a task's due time) or two (a shift's start and end). */
  times: DateTimeFieldTime[];
};

/** Parse a `YYYY-MM-DD` key as local midnight. */
const fromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const toggleClass = (open: boolean) => `min-h-touch justify-center rounded-pill px-4 ${open ? 'bg-surface2' : ''}`;

/**
 * Google Calendar–style date and time row: tap the date for a month calendar,
 * tap a time for hour / minute / AM-PM wheels. One panel open at a time. The
 * row wraps on narrow phones, so start and end drop under the date.
 */
export function DateTimeField({ label, day, onChangeDay, times }: DateTimeFieldProps) {
  // DATE_PANEL, a time's index as a string, or null when closed.
  const [open, setOpen] = useState<string | null>(null);
  const [month, setMonth] = useState(() => fromKey(day));

  const toggle = (panel: string) => {
    if (panel === DATE_PANEL) setMonth(fromKey(day));
    setOpen((current) => (current === panel ? null : panel));
  };

  const pickDay = (key: string) => {
    onChangeDay(key);
    setOpen(null);
  };

  const page = (step: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + step, 1));

  const dayText = formatDueDay(atDayMinutes(day, 0));
  const openTime = open !== null && open !== DATE_PANEL ? times[Number(open)] : undefined;

  return (
    <FieldLabel label={label}>
      <View className="gap-1 rounded-input border-[1.5px] border-line bg-surface p-1">
        <View className="flex-row flex-wrap items-center justify-between gap-1">
          <PressableScale
            onPress={() => toggle(DATE_PANEL)}
            accessibilityRole="button"
            accessibilityLabel={s.pickDate(dayText)}
            accessibilityState={{ expanded: open === DATE_PANEL }}
            className={toggleClass(open === DATE_PANEL)}
          >
            <AppText variant="bodyStrong">{dayText}</AppText>
          </PressableScale>
          <View className="flex-row items-center">
            {times.map((t, i) => {
              const text = formatMinutes(t.minutes);
              return (
                <Fragment key={t.label}>
                  {i > 0 ? (
                    <AppText tone="ink2" importantForAccessibility="no">
                      –
                    </AppText>
                  ) : null}
                  <PressableScale
                    onPress={() => toggle(String(i))}
                    accessibilityRole="button"
                    accessibilityLabel={s.pickTime(t.label, text)}
                    accessibilityState={{ expanded: open === String(i) }}
                    className={toggleClass(open === String(i))}
                  >
                    <AppText variant="bodyStrong" numeric>
                      {text}
                    </AppText>
                  </PressableScale>
                </Fragment>
              );
            })}
          </View>
        </View>

        {open === DATE_PANEL ? (
          <View className="gap-2 px-2 pb-2">
            <View className="flex-row items-center justify-between gap-3">
              <AppText variant="headline" accessibilityRole="header">
                {formatMonthYear(month)}
              </AppText>
              <View className="flex-row gap-2">
                <IconButton
                  icon={<AppText variant="headline">‹</AppText>}
                  onPress={() => page(-1)}
                  accessibilityLabel={s.previousMonth}
                />
                <IconButton
                  icon={<AppText variant="headline">›</AppText>}
                  onPress={() => page(1)}
                  accessibilityLabel={s.nextMonth}
                />
              </View>
            </View>
            <MonthGrid weeks={monthWeeks(month, NO_MARKS)} selectedKey={day} onSelect={pickDay} />
          </View>
        ) : null}

        {openTime ? (
          <View className="px-2 pb-2">
            <TimeWheel key={open} value={openTime.minutes} onChange={openTime.onChange} />
          </View>
        ) : null}
      </View>
    </FieldLabel>
  );
}
