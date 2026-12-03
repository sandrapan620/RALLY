import { View } from 'react-native';

import { strings } from '@/lib/strings';
import { WHEEL_ITEM_HEIGHT, WHEEL_VISIBLE_ROWS, WheelColumn } from './WheelColumn';

const s = strings.manage;
const MINUTE_STEP = 5;
const HOURS = ['12', ...Array.from({ length: 11 }, (_, i) => String(i + 1))];
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => String(i * MINUTE_STEP).padStart(2, '0'));
const PERIODS = [s.am, s.pm];

type TimeWheelProps = {
  /** Minutes since midnight. */
  value: number;
  onChange: (minutes: number) => void;
};

/** Hour, minute (5-minute steps) and AM/PM wheels, like the Google Calendar time picker. */
export function TimeWheel({ value, onChange }: TimeWheelProps) {
  const hour = Math.floor(value / 60) % 12;
  const minute = Math.min(MINUTES.length - 1, Math.round((value % 60) / MINUTE_STEP));
  const period = value >= 12 * 60 ? 1 : 0;

  const set = (h: number, m: number, p: number) => onChange((h + p * 12) * 60 + m * MINUTE_STEP);

  return (
    <View className="flex-row justify-center gap-2" style={{ height: WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE_ROWS }}>
      {/* Band behind the middle row marks the selection. */}
      <View
        pointerEvents="none"
        className="absolute left-0 right-0 rounded-pill bg-surface2"
        style={{ top: WHEEL_ITEM_HEIGHT * Math.floor(WHEEL_VISIBLE_ROWS / 2), height: WHEEL_ITEM_HEIGHT }}
      />
      <WheelColumn labels={HOURS} index={hour} onChange={(h) => set(h, minute, period)} accessibilityLabel={s.hour} />
      <WheelColumn labels={MINUTES} index={minute} onChange={(m) => set(hour, m, period)} accessibilityLabel={s.minute} />
      <WheelColumn labels={PERIODS} index={period} onChange={(p) => set(hour, minute, p)} accessibilityLabel={s.amPm} />
    </View>
  );
}
